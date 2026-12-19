import { create } from 'zustand';
import {
  MENU_ITEMS,
  STADIUM_SECTIONS,
  SYSTEMS_METADATA,
} from '../utils/constants';
import { clamp, formatSimClock, lerp } from '../utils/math';
import { createInitialTelemetryHistory } from '../simulation/telemetry';
import {
  sampleExternalWeatherFeed,
  simulatedIoTProvider,
} from '../simulation/services/iotSensorService';
import {
  classifyCoverageLabel,
  createDecision,
  evaluateCanopyClimateAI,
  evaluateThermalHotspotAI,
} from '../simulation/services/aiDecisionEngine';
import { buildCrossSystemEvent } from '../simulation/services/eventBus';
import { followTargets } from '../components/canvas/followCameraTargets';
import type {
  AIDecision,
  CameraPresetId,
  DeliveryOrder,
  FollowCameraMode,
  RobotUnit,
  SensorLabelMode,
  StadiumStoreState,
  SystemId,
  ThermalSector,
} from '../types/stadium';

let orderSeq = 400;
let autoDispatchCooldown = 0;

function createInitialRobots(): RobotUnit[] {
  return Array.from({ length: 6 }, (_, i) => {
    const startSection = (i * 1) % 8;
    const isInitialTransit = i < 2;
    return {
      id: `BOT-0${i + 1}`,
      label: `Rover 0${i + 1}`,
      phase: isInitialTransit ? 'TUNNEL_TRANSIT' : 'IDLE_DOCK',
      tunnelAngle: (i / 6) * Math.PI * 2,
      targetSectionIdx: startSection,
      targetSectionName: STADIUM_SECTIONS[startSection].shortName,
      orderId: isInitialTransit ? `ORD-${398 + i}` : null,
      orderItem: isInitialTransit ? MENU_ITEMS[i % MENU_ITEMS.length] : null,
      deliveryProgressPct: isInitialTransit ? 25 + i * 15 : 0,
      elevatorHeight: 0,
      compartmentOpenPct: 0,
      batteryPct: 78 + ((i * 7) % 18),
    };
  });
}

function createInitialOrders(): DeliveryOrder[] {
  return [
    {
      id: 'ORD-398',
      sectionIdx: 0,
      sectionName: 'SEC-101',
      item: MENU_ITEMS[0],
      status: 'IN_TRANSIT',
      assignedRobotId: 'BOT-01',
      createdAt: '18:01',
    },
    {
      id: 'ORD-399',
      sectionIdx: 3,
      sectionName: 'SEC-104',
      item: MENU_ITEMS[1],
      status: 'IN_TRANSIT',
      assignedRobotId: 'BOT-02',
      createdAt: '18:02',
    },
  ];
}

function createInitialThermalSectors(): ThermalSector[] {
  return STADIUM_SECTIONS.map((sec, idx) => ({
    idx,
    name: sec.shortName,
    angle: sec.angle,
    tempC: Number((22.6 + Math.sin(idx * 0.9) * 1.1).toFixed(1)),
    crowdLoadPct: Math.round(68 + Math.cos(idx * 0.8) * 10),
    hasHotspot: false,
    beingCooled: idx % 2 === 0,
  }));
}

const initialCanopy = {
  status: 'optimal' as const,
  rainIntensity: 12,
  canopyDeployment: 12,
  canopyModeLabel: 'OPEN' as const,
  autoMode: true,
  cisternLevelPct: 68.4,
  cisternCapacityLiters: 1200000,
  harvestedTodayLiters: 248600,
  filtrationActive: true,
  filtrationFlowLpm: 140,
  activeRainSensors: 24,
};

const initialRobotsState = {
  status: 'active' as const,
  activeRobots: 6,
  totalRobots: 48,
  xrayTunnelMode: false,
  autoDispatchEnabled: true,
  ordersInTransit: 2,
  completedDeliveries: 142,
  avgDeliveryTimeSec: 192,
  robotSpeedMultiplier: 1,
  batteryReservePct: 86.4,
  robots: createInitialRobots(),
  orders: createInitialOrders(),
};

const initialDronesState = {
  status: 'optimal' as const,
  activeThermalDrones: 6,
  activeSecurityDrones: 4,
  coolingMistingEnabled: true,
  securityPatrolEnabled: true,
  heatmapVisible: true,
  geofenceVisible: true,
  pitchTempC: 23.4,
  peakHotspotTempC: 24.1,
  airspaceThreatLevel: 'clear' as const,
  droneAltitudeOffset: 0,
  sectors: createInitialThermalSectors(),
  rogueIntrusion: {
    active: false,
    phase: 'NONE' as const,
    progress: 0,
    roguePos: [76, 36, -54] as [number, number, number],
    interceptorPos: [46, 27.5, 0] as [number, number, number],
    threatClassification: 'None',
    confidencePct: 0,
  },
};

const initialPiezoState = {
  status: 'active' as const,
  crowdDensityPct: 74,
  instantOutputKw: 106.4,
  cumulativeEnergyKwh: 1428.5,
  activeTilesCount: 3840,
  gridFeedEfficiencyPct: 96.2,
  pulseVisualizerEnabled: true,
  batteryPct: 76.5,
  batteryKwh: 344.2,
  batteryCapacityKwh: 450,
  sensorsLoadKw: 22.4,
  lightingLoadKw: 38.0,
  robotChargingLoadKw: 24.5,
  goalCelebrationActive: false,
  goalCelebrationTimerSec: 0,
};

const initialDecisions: AIDecision[] = [
  createDecision(
    45,
    'GRID-OPTIMIZER-AI',
    'Piezo Surplus (+21.5 kW Net)',
    'Routing surplus kinetic energy to LFP Battery Vault & Sub-Grid Dock B.',
    97.4,
    'piezo-flooring',
    'Piezo = 106.4 kW | Total Arena Load = 84.9 kW',
    'Positive Kinetic Generation Surplus'
  ),
  createDecision(
    52,
    'THERMAL-VISION-AI',
    'Bowl Microclimate Nominal (23.4°C)',
    'Maintaining 6-drone evaporative misting loop from Cistern A.',
    95.8,
    'drone-network',
    'Avg Bowl LWIR = 23.4°C | Cistern = 68.4%',
    'Balanced Thermal Comfort Envelope'
  ),
  createDecision(
    58,
    'LOGISTICS-AI',
    '2 Active Orders Dispatched',
    'BOT-01 & BOT-02 assigned to SEC-101 and SEC-104 vertical lift shafts.',
    98.1,
    'underground-robots',
    'Queue = 2 Orders | Fleet Charge = 86.4%',
    'Optimal Sub-Grid Tunnel Route Available'
  ),
];

const initialEvents = [
  buildCrossSystemEvent(
    40,
    'piezo-flooring',
    'underground-robots',
    'South Plaza kinetic harvest powering Sub-Grid Inductive Dock B (24.5 kW).',
    'success'
  ),
  buildCrossSystemEvent(
    48,
    'canopy-water',
    'drone-network',
    'UV-filtered rainwater (0.28 NTU) feeding Thermal Drone misting reservoirs.',
    'info'
  ),
  buildCrossSystemEvent(
    56,
    'drone-network',
    'global',
    '48m Geofenced Airspace Shield clear. 4 patrol interceptors on UWB mesh.',
    'info'
  ),
];

function shortestAngleDiff(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export const useStadiumStore = create<StadiumStoreState>((set, get) => ({
  activeSystem: 'overview',
  activeCameraPreset: 'aerial-overview',
  cameraTransitionTrigger: 0,
  followCameraMode: 'none' as FollowCameraMode,
  followCameraPhase: '',
  followedRobotId: null,
  customCameraFocus: null,
  hoveredEntityId: null,
  selectedEntityId: null,
  showOverviewModal: false,
  showIntroOverlay: true,
  guidedTourActive: false,
  guidedTourStep: 0,
  showLabels3D: true,
  sensorLabelMode: 'contextual' as SensorLabelMode,
  selectedSensorId: null,
  hoveredSensorId: null,
  showCutawayConcourse: false,

  dataSourceMode: 'SIMULATED',
  environmentMode: 'night',
  autoEnvCycle: false,
  presentationMode: false,
  showIoTMesh: true,
  simulationRunning: true,
  simulationSpeed: 1,
  ambientNightIntensity: 0.85,
  simTimeSeconds: 60,

  canopyWater: initialCanopy,
  undergroundRobots: initialRobotsState,
  droneNetwork: initialDronesState,
  piezoFlooring: initialPiezoState,

  iotSnapshot: simulatedIoTProvider.sampleTelemetry({
    simTimeSeconds: 60,
    canopyWater: initialCanopy,
    undergroundRobots: initialRobotsState,
    droneNetwork: initialDronesState,
    piezoFlooring: initialPiezoState,
  }),
  externalWeather: sampleExternalWeatherFeed(12, 'night', 60),
  aiDecisions: initialDecisions,
  telemetryHistory: createInitialTelemetryHistory(),
  events: initialEvents,

  setActiveSystem: (system: SystemId, syncCamera = true) =>
    set((state) => {
      const targetPreset = SYSTEMS_METADATA[system].defaultCameraPreset;
      const isRobots = system === 'underground-robots';
      return {
        activeSystem: system,
        activeCameraPreset: syncCamera ? targetPreset : state.activeCameraPreset,
        cameraTransitionTrigger: syncCamera
          ? state.cameraTransitionTrigger + 1
          : state.cameraTransitionTrigger,
        followCameraMode: syncCamera ? 'none' : state.followCameraMode,
        followCameraPhase: syncCamera ? '' : state.followCameraPhase,
        customCameraFocus: null,
        undergroundRobots: {
          ...state.undergroundRobots,
          xrayTunnelMode: isRobots
            ? true
            : system === 'overview'
              ? state.undergroundRobots.xrayTunnelMode
              : false,
        },
        showCutawayConcourse: isRobots
          ? true
          : system === 'overview'
            ? state.showCutawayConcourse
            : false,
      };
    }),

  setCameraPreset: (preset: CameraPresetId) =>
    set((state) => ({
      activeCameraPreset: preset,
      cameraTransitionTrigger: state.cameraTransitionTrigger + 1,
      followCameraMode: 'none',
      followCameraPhase: '',
      customCameraFocus: null,
    })),

  triggerCameraReset: () =>
    set((state) => ({
      activeCameraPreset: SYSTEMS_METADATA[state.activeSystem].defaultCameraPreset,
      cameraTransitionTrigger: state.cameraTransitionTrigger + 1,
      followCameraMode: 'none',
      followCameraPhase: '',
      customCameraFocus: null,
    })),

  setFollowCameraMode: (mode, robotId = null) => {
    const state = get();
    if (mode === 'none') {
      get().exitFollowCamera();
      return;
    }

    if (mode === 'drone-security') {
      set({
        activeSystem: 'drone-network',
        followCameraMode: 'drone-security',
        followCameraPhase: state.droneNetwork.rogueIntrusion.active
          ? 'INTERCEPTING ROGUE UAV'
          : 'SECURITY PATROL',
        customCameraFocus: null,
        droneNetwork: {
          ...state.droneNetwork,
          securityPatrolEnabled: true,
          activeSecurityDrones: Math.max(4, state.droneNetwork.activeSecurityDrones),
          geofenceVisible: true,
        },
      });
      return;
    }

    if (mode === 'robot-delivery') {
      const activeBot =
        (robotId && state.undergroundRobots.robots.find((r) => r.id === robotId)) ||
        state.undergroundRobots.robots.find(
          (r) =>
            r.phase === 'COMPARTMENT_OPEN' ||
            r.phase === 'ELEVATOR_ASCENT' ||
            r.phase === 'TUNNEL_TRANSIT' ||
            r.phase === 'ELEVATOR_DESCENT'
        );

      let chosenId = activeBot?.id ?? state.undergroundRobots.robots[0]?.id ?? 'BOT-01';

      set((s) => ({
        activeSystem: 'underground-robots',
        followCameraMode: 'robot-delivery',
        followCameraPhase: 'SUB-SURFACE TUNNEL TRANSIT',
        followedRobotId: chosenId,
        customCameraFocus: null,
        showCutawayConcourse: true,
        undergroundRobots: {
          ...s.undergroundRobots,
          xrayTunnelMode: true,
        },
      }));

      // Ensure at least one rover is actively delivering so the full journey is immediately visible
      if (!activeBot) {
        get().createDeliveryOrder(0);
        const updatedActive = get().undergroundRobots.robots.find(
          (r) => r.phase !== 'IDLE_DOCK' && r.phase !== 'CHARGING'
        );
        if (updatedActive) {
          set({ followedRobotId: updatedActive.id });
        }
      }
      return;
    }

    if (mode === 'rainwater-flow') {
      followTargets.rainwaterReplayNonce += 1;
      const needRainBoost = state.canopyWater.rainIntensity < 40;
      set((s) => ({
        activeSystem: 'canopy-water',
        followCameraMode: 'rainwater-flow',
        followCameraPhase: 'ROOF GUTTER COLLECTION',
        customCameraFocus: null,
        canopyWater: {
          ...s.canopyWater,
          rainIntensity: needRainBoost ? 68 : s.canopyWater.rainIntensity,
          filtrationActive: true,
          status: 'active',
        },
      }));
    }
  },

  exitFollowCamera: () =>
    set((state) => ({
      followCameraMode: 'none',
      followCameraPhase: '',
      customCameraFocus: null,
      activeCameraPreset: SYSTEMS_METADATA[state.activeSystem].defaultCameraPreset,
      cameraTransitionTrigger: state.cameraTransitionTrigger + 1,
    })),

  setFollowCameraPhase: (phase) =>
    set((state) =>
      state.followCameraPhase === phase ? state : { followCameraPhase: phase }
    ),

  setFollowedRobotId: (robotId) => set({ followedRobotId: robotId }),

  focusCameraOnPosition: (target, offset = [12, 8, 14]) =>
    set((state) => ({
      followCameraMode: 'none',
      followCameraPhase: '',
      customCameraFocus: {
        position: [
          target[0] + offset[0],
          target[1] + offset[1],
          target[2] + offset[2],
        ],
        target,
        trigger: (state.customCameraFocus?.trigger ?? 0) + 1,
      },
    })),

  setHoveredEntity: (id) => set({ hoveredEntityId: id }),
  setSelectedEntity: (id) => set({ selectedEntityId: id }),
  setShowOverviewModal: (open) => set({ showOverviewModal: open }),
  dismissIntroOverlay: () => set({ showIntroOverlay: false }),
  openIntroOverlay: () => set({ showIntroOverlay: true }),

  startGuidedTour: () => {
    set({ showIntroOverlay: false, guidedTourActive: true });
    get().setGuidedTourStep(0);
  },

  stopGuidedTour: () => set({ guidedTourActive: false }),

  setGuidedTourStep: (step: number) => {
    const safeStep = clamp(step, 0, 4);
    set({ guidedTourStep: safeStep, guidedTourActive: true });

    if (safeStep === 0) {
      // Clean baseline overview
      if (get().canopyWater.rainIntensity > 50) {
        get().triggerWeatherStressTest();
      }
      get().setActiveSystem('overview', true);
    } else if (safeStep === 1) {
      get().setActiveSystem('canopy-water', true);
      if (get().canopyWater.rainIntensity <= 65) {
        get().triggerWeatherStressTest();
      }
    } else if (safeStep === 2) {
      if (get().canopyWater.rainIntensity > 65) {
        get().triggerWeatherStressTest();
      }
      get().setActiveSystem('underground-robots', true);
      get().createDeliveryOrder(0);
    } else if (safeStep === 3) {
      get().setActiveSystem('drone-network', true);
      get().triggerThermalHotspot(5);
      get().triggerRogueDroneIntrusion();
    } else if (safeStep === 4) {
      get().setActiveSystem('piezo-flooring', true);
      get().triggerGoalCelebration();
    }
  },

  resetSimulation: () => {
    autoDispatchCooldown = 0;
    const freshRobots = createInitialRobots();
    const freshOrders = createInitialOrders();
    const freshSectors = createInitialThermalSectors();
    const freshCanopy = { ...initialCanopy };
    const freshRobotsState = {
      ...initialRobotsState,
      robots: freshRobots,
      orders: freshOrders,
    };
    const freshDronesState = {
      ...initialDronesState,
      sectors: freshSectors,
      rogueIntrusion: { ...initialDronesState.rogueIntrusion },
    };
    const freshPiezoState = { ...initialPiezoState };

    set((state) => ({
      activeSystem: 'overview',
      activeCameraPreset: 'aerial-overview',
      cameraTransitionTrigger: state.cameraTransitionTrigger + 1,
      followCameraMode: 'none',
      followCameraPhase: '',
      followedRobotId: null,
      customCameraFocus: null,
      selectedSensorId: null,
      hoveredSensorId: null,
      sensorLabelMode: 'contextual',
      environmentMode: 'night',
      autoEnvCycle: false,
      presentationMode: false,
      guidedTourActive: false,
      guidedTourStep: 0,
      showCutawayConcourse: false,
      simulationRunning: true,
      simulationSpeed: 1,
      simTimeSeconds: 60,
      canopyWater: freshCanopy,
      undergroundRobots: freshRobotsState,
      droneNetwork: freshDronesState,
      piezoFlooring: freshPiezoState,
      iotSnapshot: simulatedIoTProvider.sampleTelemetry({
        simTimeSeconds: 60,
        canopyWater: freshCanopy,
        undergroundRobots: freshRobotsState,
        droneNetwork: freshDronesState,
        piezoFlooring: freshPiezoState,
      }),
      externalWeather: sampleExternalWeatherFeed(12, 'night', 60),
      telemetryHistory: createInitialTelemetryHistory(),
      aiDecisions: initialDecisions,
      events: [
        buildCrossSystemEvent(
          60,
          'piezo-flooring',
          'global',
          'Digital Twin simulation reset to nominal baseline state.',
          'info'
        ),
      ],
    }));
  },

  setEnvironmentMode: (mode) =>
    set({
      environmentMode: mode,
      autoEnvCycle: false,
      ambientNightIntensity: mode === 'night' ? 1 : mode === 'sunset' ? 0.65 : 0.15,
    }),

  toggleAutoEnvCycle: () =>
    set((s) => ({ autoEnvCycle: !s.autoEnvCycle })),

  togglePresentationMode: () =>
    set((s) => ({ presentationMode: !s.presentationMode })),

  toggleIoTMesh: () => set((s) => ({ showIoTMesh: !s.showIoTMesh })),

  toggleLabels3D: () =>
    set((s) => ({
      showLabels3D: !s.showLabels3D,
      sensorLabelMode: !s.showLabels3D && s.sensorLabelMode === 'off' ? 'contextual' : s.sensorLabelMode,
    })),
  setSensorLabelMode: (mode) =>
    set({
      sensorLabelMode: mode,
      showLabels3D: mode !== 'off',
    }),
  setSelectedSensorId: (id) => set({ selectedSensorId: id }),
  setHoveredSensorId: (id) => set({ hoveredSensorId: id }),
  toggleCutawayConcourse: () =>
    set((s) => ({ showCutawayConcourse: !s.showCutawayConcourse })),

  toggleSimulation: () =>
    set((s) => ({ simulationRunning: !s.simulationRunning })),
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),

  // --- SYSTEM 1: CANOPY & RAINWATER ---
  setRainIntensity: (value) => {
    const clamped = clamp(value, 0, 100);
    const prev = get().canopyWater.rainIntensity;
    set((s) => ({
      canopyWater: {
        ...s.canopyWater,
        rainIntensity: clamped,
        status: clamped > 55 ? 'active' : 'optimal',
      },
    }));
    if (prev <= 50 && clamped > 50) {
      const simTime = get().simTimeSeconds;
      const decision = createDecision(
        simTime,
        'CLIMATE-AI',
        `Heavy Rain Front (${clamped}%)`,
        'Deploying full canopy seal & engaging high-rate UV cistern filtration.',
        97.2,
        'canopy-water'
      );
      set((s) => ({
        aiDecisions: [decision, ...s.aiDecisions].slice(0, 12),
      }));
      get().emitCrossSystemEvent(
        'canopy-water',
        'drone-network',
        'Heavy precipitation detected: Canopy sealing & thermal drones entering upper shelter ring.',
        'warning'
      );
    }
  },

  setCanopyDeployment: (value) => {
    const clamped = clamp(value, 0, 100);
    set((s) => ({
      canopyWater: {
        ...s.canopyWater,
        autoMode: false,
        canopyDeployment: clamped,
        canopyModeLabel: classifyCoverageLabel(clamped),
      },
    }));
  },

  setCanopyPreset: (preset) => {
    const map = { open: 10, partial: 55, full: 100 };
    const target = map[preset];
    set((s) => ({
      canopyWater: {
        ...s.canopyWater,
        autoMode: false,
        canopyDeployment: target,
        canopyModeLabel: classifyCoverageLabel(target),
      },
    }));
    get().emitCrossSystemEvent(
      'canopy-water',
      'global',
      `Manual canopy override set to ${classifyCoverageLabel(target)} (${target}%).`,
      'info'
    );
  },

  toggleCanopyAutoMode: () =>
    set((s) => ({
      canopyWater: {
        ...s.canopyWater,
        autoMode: !s.canopyWater.autoMode,
      },
    })),

  // --- SYSTEM 2: UNDERGROUND ROBOTS ---
  toggleXrayTunnelMode: () =>
    set((s) => ({
      undergroundRobots: {
        ...s.undergroundRobots,
        xrayTunnelMode: !s.undergroundRobots.xrayTunnelMode,
      },
      showCutawayConcourse: !s.undergroundRobots.xrayTunnelMode,
    })),

  toggleAutoDispatch: () =>
    set((s) => ({
      undergroundRobots: {
        ...s.undergroundRobots,
        autoDispatchEnabled: !s.undergroundRobots.autoDispatchEnabled,
      },
    })),

  setRobotSpeedMultiplier: (speed) =>
    set((s) => ({
      undergroundRobots: {
        ...s.undergroundRobots,
        robotSpeedMultiplier: clamp(speed, 0.5, 2.5),
      },
    })),

  createDeliveryOrder: (sectionIdx, item) => {
    const state = get();
    orderSeq += 1;
    const chosenIdx =
      sectionIdx !== undefined
        ? clamp(sectionIdx, 0, 7)
        : orderSeq % STADIUM_SECTIONS.length;
    const section = STADIUM_SECTIONS[chosenIdx];
    const chosenItem =
      item ?? MENU_ITEMS[orderSeq % MENU_ITEMS.length];
    const newOrderId = `ORD-${orderSeq}`;

    // Find best idle robot (highest battery)
    const idleRobots = state.undergroundRobots.robots
      .filter((r) => r.phase === 'IDLE_DOCK' && r.batteryPct >= 28)
      .sort((a, b) => b.batteryPct - a.batteryPct);

    const assignedBot = idleRobots[0] ?? null;

    const newOrder: DeliveryOrder = {
      id: newOrderId,
      sectionIdx: chosenIdx,
      sectionName: section.shortName,
      item: chosenItem,
      status: assignedBot ? 'IN_TRANSIT' : 'QUEUED',
      assignedRobotId: assignedBot ? assignedBot.id : null,
      createdAt: formatSimClock(state.simTimeSeconds),
    };

    const updatedRobots = state.undergroundRobots.robots.map((bot) =>
      assignedBot && bot.id === assignedBot.id
        ? {
            ...bot,
            phase: 'TUNNEL_TRANSIT' as const,
            targetSectionIdx: chosenIdx,
            targetSectionName: section.shortName,
            orderId: newOrderId,
            orderItem: chosenItem,
            deliveryProgressPct: 5,
            elevatorHeight: 0,
            compartmentOpenPct: 0,
          }
        : bot
    );

    const decision = createDecision(
      state.simTimeSeconds,
      'LOGISTICS-AI',
      assignedBot
        ? `Order ${newOrderId} → ${assignedBot.id}`
        : `Order ${newOrderId} Queued`,
      assignedBot
        ? `Routing ${assignedBot.id} via sub-surface ring to ${section.shortName} lift shaft.`
        : `All rovers active; queued for next available dock return.`,
      98.6,
      'underground-robots'
    );

    set((s) => ({
      undergroundRobots: {
        ...s.undergroundRobots,
        robots: updatedRobots,
        orders: [newOrder, ...s.undergroundRobots.orders].slice(0, 8),
        ordersInTransit: updatedRobots.filter(
          (r) => r.phase !== 'IDLE_DOCK' && r.phase !== 'CHARGING'
        ).length,
      },
      aiDecisions: [decision, ...s.aiDecisions].slice(0, 12),
    }));
  },

  // --- SYSTEM 3: DRONE NETWORK ---
  toggleCoolingMisting: () => {
    const next = !get().droneNetwork.coolingMistingEnabled;
    set((s) => ({
      droneNetwork: {
        ...s.droneNetwork,
        coolingMistingEnabled: next,
        activeThermalDrones: next ? 6 : 2,
      },
    }));
    get().emitCrossSystemEvent(
      'drone-network',
      'canopy-water',
      next
        ? 'Thermal misting fleet engaged; drawing UV-treated greywater from Cistern A.'
        : 'Thermal misting fleet docked; cistern draw paused.',
      'info'
    );
  },

  toggleSecurityPatrol: () =>
    set((s) => ({
      droneNetwork: {
        ...s.droneNetwork,
        securityPatrolEnabled: !s.droneNetwork.securityPatrolEnabled,
        activeSecurityDrones: !s.droneNetwork.securityPatrolEnabled ? 4 : 1,
      },
    })),

  toggleThermalHeatmap: () =>
    set((s) => ({
      droneNetwork: {
        ...s.droneNetwork,
        heatmapVisible: !s.droneNetwork.heatmapVisible,
      },
    })),

  toggleGeofenceShield: () =>
    set((s) => ({
      droneNetwork: {
        ...s.droneNetwork,
        geofenceVisible: !s.droneNetwork.geofenceVisible,
      },
    })),

  triggerThermalHotspot: (sectorIdx) => {
    const state = get();
    const targetIdx =
      sectorIdx !== undefined
        ? clamp(sectorIdx, 0, 7)
        : Math.floor((state.simTimeSeconds * 1.3) % 8);
    const secName = STADIUM_SECTIONS[targetIdx].shortName;

    const updatedSectors = state.droneNetwork.sectors.map((sec) =>
      sec.idx === targetIdx
        ? {
            ...sec,
            tempC: 29.8,
            crowdLoadPct: 96,
            hasHotspot: true,
            beingCooled: true,
          }
        : sec
    );

    const decision = createDecision(
      state.simTimeSeconds,
      'THERMAL-VISION-AI',
      `Hotspot Alert @ ${secName} (29.8°C)`,
      `Dispatching thermal misting drones to ${secName}; requesting chilled mist water from SYS-01.`,
      97.9,
      'drone-network'
    );

    set((s) => ({
      droneNetwork: {
        ...s.droneNetwork,
        coolingMistingEnabled: true,
        activeThermalDrones: 6,
        heatmapVisible: true,
        sectors: updatedSectors,
        peakHotspotTempC: 29.8,
      },
      aiDecisions: [decision, ...s.aiDecisions].slice(0, 12),
    }));

    get().emitCrossSystemEvent(
      'drone-network',
      'canopy-water',
      `Thermal hotspot detected at ${secName}. Drawing misting surge from Cistern A.`,
      'warning'
    );
  },

  triggerRogueDroneIntrusion: () => {
    const state = get();
    if (state.droneNetwork.rogueIntrusion.active) return;

    const decision = createDecision(
      state.simTimeSeconds,
      'AIRSPACE-GUARD-AI',
      'Unregistered UAV Signature (2.4 GHz)',
      'Geofence perimeter armed; scrambling Interceptor-01 for aerial containment.',
      98.4,
      'drone-network'
    );

    set((s) => ({
      droneNetwork: {
        ...s.droneNetwork,
        securityPatrolEnabled: true,
        geofenceVisible: true,
        airspaceThreatLevel: 'elevated',
        status: 'alert',
        rogueIntrusion: {
          active: true,
          phase: 'APPROACHING',
          progress: 0,
          roguePos: [76, 35, -52],
          interceptorPos: [46, 27.5, 0],
          threatClassification: 'Unauthorized Micro-Quadcopter',
          confidencePct: 98.4,
        },
      },
      aiDecisions: [decision, ...s.aiDecisions].slice(0, 12),
    }));

    get().emitCrossSystemEvent(
      'drone-network',
      'global',
      'AIRSPACE ALERT: Unidentified UAV approaching 48m geofence. Interceptor dispatched!',
      'warning'
    );
  },

  triggerWeatherStressTest: () => {
    const currentRain = get().canopyWater.rainIntensity;
    const stormActive = currentRain > 65;
    const simTime = get().simTimeSeconds;

    if (stormActive) {
      set((s) => ({
        canopyWater: {
          ...s.canopyWater,
          rainIntensity: 10,
          autoMode: true,
          status: 'optimal',
        },
        droneNetwork: {
          ...s.droneNetwork,
          coolingMistingEnabled: true,
          activeThermalDrones: 6,
          airspaceThreatLevel: s.droneNetwork.rogueIntrusion.active
            ? 'elevated'
            : 'clear',
        },
      }));
      get().emitCrossSystemEvent(
        'canopy-water',
        'global',
        'Storm front cleared. Canopy reopening and thermal drone airspace restored.',
        'success'
      );
    } else {
      const decision = createDecision(
        simTime,
        'CLIMATE-AI',
        'Severe Storm Cell (88% Rain)',
        'Sealing stadium roof to 100%, opening UV siphon valves, recalling bowl drones.',
        99.1,
        'canopy-water'
      );
      set((s) => ({
        canopyWater: {
          ...s.canopyWater,
          rainIntensity: 88,
          autoMode: true,
          status: 'active',
        },
        droneNetwork: {
          ...s.droneNetwork,
          coolingMistingEnabled: false,
          activeThermalDrones: 2,
          airspaceThreatLevel: s.droneNetwork.rogueIntrusion.active
            ? 'elevated'
            : 'monitoring',
        },
        aiDecisions: [decision, ...s.aiDecisions].slice(0, 12),
      }));
      get().emitCrossSystemEvent(
        'canopy-water',
        'drone-network',
        'STORM PROTOCOL: Acoustic sensors at 88%. Canopy sealing, thermal misting paused, runoff captured.',
        'warning'
      );
    }
  },

  // --- SYSTEM 4: PIEZO FLOORING & GOAL CELEBRATION ---
  setCrowdDensity: (value) =>
    set((s) => ({
      piezoFlooring: {
        ...s.piezoFlooring,
        crowdDensityPct: clamp(value, 10, 100),
      },
    })),

  togglePiezoPulseVisualizer: () =>
    set((s) => ({
      piezoFlooring: {
        ...s.piezoFlooring,
        pulseVisualizerEnabled: !s.piezoFlooring.pulseVisualizerEnabled,
      },
    })),

  triggerGoalCelebration: () => {
    const state = get();
    const decision = createDecision(
      state.simTimeSeconds,
      'GRID-OPTIMIZER-AI',
      'GOAL SURGE // Kinetic Peak +240 kW',
      'Capturing synchronized crowd jump burst into LFP Battery Vault & boosting robot fast-charge.',
      99.5,
      'piezo-flooring'
    );

    set((s) => ({
      piezoFlooring: {
        ...s.piezoFlooring,
        goalCelebrationActive: true,
        goalCelebrationTimerSec: 10,
        pulseVisualizerEnabled: true,
      },
      aiDecisions: [decision, ...s.aiDecisions].slice(0, 12),
    }));

    get().emitCrossSystemEvent(
      'piezo-flooring',
      'global',
      'GOAL CELEBRATION SURGE! Plaza tiles generating +240 kW burst; charging Battery Vault & robot docks.',
      'success'
    );
  },

  emitCrossSystemEvent: (source, target, message, severity = 'info') =>
    set((s) => {
      const newEvent = buildCrossSystemEvent(
        s.simTimeSeconds,
        source,
        target,
        message,
        severity
      );
      return {
        events: [newEvent, ...s.events].slice(0, 14),
      };
    }),

  // --- UNIFIED SIMULATION TICK ---
  stepSimulation: (deltaSec: number) =>
    set((state) => {
      if (!state.simulationRunning) return state;

      const dt = deltaSec * state.simulationSpeed;
      const nextSimTime = state.simTimeSeconds + dt;

      // ============================================================
      // 1. CANOPY & RAINWATER COLLECTION + UV FILTRATION
      // ============================================================
      const rain = state.canopyWater.rainIntensity;
      const aiCanopy = evaluateCanopyClimateAI(rain, state.canopyWater.autoMode);
      const targetCanopy = state.canopyWater.autoMode
        ? aiCanopy.targetCoveragePct
        : state.canopyWater.canopyDeployment;

      const nextCanopy = lerp(
        state.canopyWater.canopyDeployment,
        targetCanopy,
        clamp(dt * 1.4, 0, 1)
      );
      const canopyModeLabel = classifyCoverageLabel(nextCanopy);

      const runoffRateLitersPerSec = (rain / 100) * 210;
      const mistingDrainLitersPerSec = state.droneNetwork.coolingMistingEnabled
        ? state.droneNetwork.activeThermalDrones * 2.1
        : 0;

      const filtrationActive = rain > 12 || state.canopyWater.cisternLevelPct < 96;
      const filtrationFlowLpm = Math.round(
        rain > 12 ? 120 + (rain / 100) * 950 : 65
      );

      const nextHarvested =
        state.canopyWater.harvestedTodayLiters + runoffRateLitersPerSec * dt;
      const nextCisternPct = clamp(
        state.canopyWater.cisternLevelPct +
          (runoffRateLitersPerSec - mistingDrainLitersPerSec) * 0.003 * dt,
        14,
        99.5
      );

      // ============================================================
      // 2. PIEZO ENERGY HARVESTING, BATTERY BANK & GOAL CELEBRATION
      // ============================================================
      const prevGoalActive = state.piezoFlooring.goalCelebrationActive;
      const nextGoalTimer = Math.max(
        0,
        state.piezoFlooring.goalCelebrationTimerSec - dt
      );
      const goalCelebrationActive = nextGoalTimer > 0;

      const crowd = goalCelebrationActive
        ? 100
        : state.piezoFlooring.crowdDensityPct;
      const waveOsc = Math.sin(nextSimTime * 0.8) * 6.5;
      const goalSurgeKw = goalCelebrationActive
        ? 112 + Math.sin(nextSimTime * 9.0) * 18
        : 0;

      const targetOutputKw = clamp(
        crowd * 1.38 + waveOsc + (rain > 50 ? 8 : 0) + goalSurgeKw,
        12,
        265
      );
      const nextOutputKw = lerp(
        state.piezoFlooring.instantOutputKw,
        targetOutputKw,
        clamp(dt * 2.4, 0, 1)
      );
      const nextCumulativeKwh =
        state.piezoFlooring.cumulativeEnergyKwh + (nextOutputKw * dt) / 360;

      // Power loads across stadium ecosystem
      const sensorsLoadKw = Number((18.5 + (crowd / 100) * 7.5).toFixed(1));
      const lightingLoadKw = Number(
        (32 + (goalCelebrationActive ? 34 : 6) + (rain > 50 ? 8 : 0)).toFixed(1)
      );

      // ============================================================
      // 3. UNDERGROUND AUTONOMOUS ROBOTS STATE MACHINE
      // ============================================================
      let completedDelta = 0;
      let nextOrders = [...state.undergroundRobots.orders];
      const speedMult = state.undergroundRobots.robotSpeedMultiplier;
      const hasPowerForCharging =
        state.piezoFlooring.batteryPct > 15 || nextOutputKw > 45;

      const updatedRobots = state.undergroundRobots.robots.map((bot) => {
        const targetSec = STADIUM_SECTIONS[bot.targetSectionIdx];
        let nextBot = { ...bot };

        if (bot.phase === 'IDLE_DOCK') {
          nextBot.tunnelAngle = (bot.tunnelAngle + dt * 0.16 * speedMult) % (Math.PI * 2);
          nextBot.elevatorHeight = 0;
          nextBot.compartmentOpenPct = 0;

          if (bot.batteryPct < 36 && hasPowerForCharging) {
            nextBot.phase = 'CHARGING';
          } else {
            // Pick up queued order if one exists
            const queuedIdx = nextOrders.findIndex((o) => o.status === 'QUEUED');
            if (queuedIdx !== -1) {
              const qOrder = nextOrders[queuedIdx];
              nextOrders[queuedIdx] = {
                ...qOrder,
                status: 'IN_TRANSIT',
                assignedRobotId: bot.id,
              };
              nextBot.phase = 'TUNNEL_TRANSIT';
              nextBot.targetSectionIdx = qOrder.sectionIdx;
              nextBot.targetSectionName = qOrder.sectionName;
              nextBot.orderId = qOrder.id;
              nextBot.orderItem = qOrder.item;
              nextBot.deliveryProgressPct = 5;
            }
          }
        } else if (bot.phase === 'CHARGING') {
          const chargeRate = hasPowerForCharging ? 6.5 * dt : 1.0 * dt;
          nextBot.batteryPct = clamp(bot.batteryPct + chargeRate, 0, 100);
          if (nextBot.batteryPct >= 94) {
            nextBot.phase = 'IDLE_DOCK';
          }
        } else if (bot.phase === 'TUNNEL_TRANSIT') {
          const diff = shortestAngleDiff(bot.tunnelAngle, targetSec.angle);
          const stepAng = dt * 0.48 * speedMult;
          if (Math.abs(diff) <= stepAng) {
            nextBot.tunnelAngle = targetSec.angle;
            nextBot.phase = 'ELEVATOR_ASCENT';
            nextBot.deliveryProgressPct = 55;
            nextOrders = nextOrders.map((o) =>
              o.id === bot.orderId ? { ...o, status: 'LIFTING' } : o
            );
          } else {
            nextBot.tunnelAngle =
              (bot.tunnelAngle + Math.sign(diff) * stepAng + Math.PI * 2) %
              (Math.PI * 2);
            nextBot.deliveryProgressPct = clamp(
              55 - (Math.abs(diff) / Math.PI) * 50,
              8,
              54
            );
          }
          nextBot.batteryPct = clamp(bot.batteryPct - 0.55 * dt, 10, 100);
        } else if (bot.phase === 'ELEVATOR_ASCENT') {
          nextBot.elevatorHeight = clamp(bot.elevatorHeight + dt * 0.42 * speedMult, 0, 1);
          nextBot.deliveryProgressPct = 55 + nextBot.elevatorHeight * 25;
          nextBot.batteryPct = clamp(bot.batteryPct - 0.4 * dt, 10, 100);
          if (nextBot.elevatorHeight >= 1) {
            nextBot.phase = 'COMPARTMENT_OPEN';
            nextBot.deliveryProgressPct = 82;
          }
        } else if (bot.phase === 'COMPARTMENT_OPEN') {
          nextBot.compartmentOpenPct = clamp(
            bot.compartmentOpenPct + dt * 55 * speedMult,
            0,
            100
          );
          nextBot.deliveryProgressPct = 82 + (nextBot.compartmentOpenPct / 100) * 10;
          if (nextBot.compartmentOpenPct >= 100) {
            nextBot.phase = 'ELEVATOR_DESCENT';
            completedDelta += 1;
            nextOrders = nextOrders.map((o) =>
              o.id === bot.orderId ? { ...o, status: 'DELIVERED' } : o
            );
          }
        } else if (bot.phase === 'ELEVATOR_DESCENT') {
          nextBot.compartmentOpenPct = clamp(
            nextBot.compartmentOpenPct - dt * 90 * speedMult,
            0,
            100
          );
          nextBot.elevatorHeight = clamp(
            nextBot.elevatorHeight - dt * 0.48 * speedMult,
            0,
            1
          );
          nextBot.deliveryProgressPct = 92 + (1 - nextBot.elevatorHeight) * 8;
          if (nextBot.elevatorHeight <= 0) {
            nextBot.orderId = null;
            nextBot.orderItem = null;
            nextBot.deliveryProgressPct = 0;
            nextBot.phase = nextBot.batteryPct < 38 ? 'CHARGING' : 'IDLE_DOCK';
          }
        }

        return nextBot;
      });

      // Auto-dispatch realistic orders periodically when enabled
      autoDispatchCooldown += dt;
      const activeOrdersCount = updatedRobots.filter(
        (r) => r.phase !== 'IDLE_DOCK' && r.phase !== 'CHARGING'
      ).length;

      if (
        state.undergroundRobots.autoDispatchEnabled &&
        autoDispatchCooldown >= 7.5 &&
        activeOrdersCount < 3
      ) {
        autoDispatchCooldown = 0;
        const idleBot = updatedRobots.find(
          (r) => r.phase === 'IDLE_DOCK' && r.batteryPct >= 35
        );
        if (idleBot) {
          orderSeq += 1;
          const secIdx = orderSeq % STADIUM_SECTIONS.length;
          const sec = STADIUM_SECTIONS[secIdx];
          const item = MENU_ITEMS[orderSeq % MENU_ITEMS.length];
          const ordId = `ORD-${orderSeq}`;
          idleBot.phase = 'TUNNEL_TRANSIT';
          idleBot.targetSectionIdx = secIdx;
          idleBot.targetSectionName = sec.shortName;
          idleBot.orderId = ordId;
          idleBot.orderItem = item;
          idleBot.deliveryProgressPct = 5;

          nextOrders = [
            {
              id: ordId,
              sectionIdx: secIdx,
              sectionName: sec.shortName,
              item,
              status: 'IN_TRANSIT' as const,
              assignedRobotId: idleBot.id,
              createdAt: formatSimClock(nextSimTime),
            },
            ...nextOrders,
          ].slice(0, 8);
        }
      }

      const chargingCount = updatedRobots.filter((r) => r.phase === 'CHARGING').length;
      const robotChargingLoadKw = Number(
        (10 + activeOrdersCount * 4.5 + chargingCount * 14).toFixed(1)
      );
      const avgFleetBattery =
        updatedRobots.reduce((sum, r) => sum + r.batteryPct, 0) /
        updatedRobots.length;

      // Update battery storage balance
      const totalLoadKw = sensorsLoadKw + lightingLoadKw + robotChargingLoadKw;
      const netPowerKw = nextOutputKw - totalLoadKw;
      const nextBatteryKwh = clamp(
        state.piezoFlooring.batteryKwh + (netPowerKw * dt) / 360,
        25,
        state.piezoFlooring.batteryCapacityKwh
      );
      const nextBatteryPct =
        (nextBatteryKwh / state.piezoFlooring.batteryCapacityKwh) * 100;

      // ============================================================
      // 4. DRONE THERMAL SECTORS & ROGUE INTRUSION INTERCEPTION
      // ============================================================
      const canopyShadeBonus = (nextCanopy / 100) * 1.9;
      const rainCooling = (rain / 100) * 2.6;
      const mistingActive =
        state.droneNetwork.coolingMistingEnabled &&
        nextCanopy <= 75 &&
        nextCisternPct > 16;

      // Simulate 6 thermal drone angles orbiting bowl
      const thermalDroneAngles = Array.from({ length: 6 }, (_, i) => {
        const phase = (i / 6) * Math.PI * 2;
        return (phase + nextSimTime * 0.32) % (Math.PI * 2);
      });

      const updatedSectors = state.droneNetwork.sectors.map((sec) => {
        const sectorCrowd = clamp(
          crowd + Math.sin(nextSimTime * 0.35 + sec.idx * 0.9) * 8,
          15,
          100
        );
        const beingCooled =
          mistingActive &&
          thermalDroneAngles.some(
            (dAng) => Math.abs(shortestAngleDiff(dAng, sec.angle)) < 0.55
          );

        const targetSectorTemp = clamp(
          21.4 +
            (sectorCrowd / 100) * 5.8 +
            (goalCelebrationActive ? 1.4 : 0) -
            (beingCooled ? 3.2 : 0) -
            canopyShadeBonus -
            rainCooling,
          17.5,
          31.5
        );

        const nextSectorTemp = lerp(
          sec.tempC,
          targetSectorTemp,
          clamp(dt * (beingCooled ? 0.9 : 0.45), 0, 1)
        );

        return {
          ...sec,
          crowdLoadPct: Math.round(sectorCrowd),
          tempC: Number(nextSectorTemp.toFixed(1)),
          beingCooled,
          hasHotspot: nextSectorTemp >= 27.2,
        };
      });

      const avgBowlTemp =
        updatedSectors.reduce((s, sec) => s + sec.tempC, 0) / updatedSectors.length;
      const peakHotspotTempC = Math.max(...updatedSectors.map((s) => s.tempC));

      // Rogue UAV Interception choreography
      let nextRogue = { ...state.droneNetwork.rogueIntrusion };
      let nextThreatLevel = state.droneNetwork.airspaceThreatLevel;
      let nextEvents = state.events;
      let nextDecisions = state.aiDecisions;

      if (nextRogue.active) {
        const p = clamp(nextRogue.progress + dt * 0.085, 0, 1);
        nextRogue.progress = p;

        if (p < 0.28) {
          const t = p / 0.28;
          nextRogue.phase = 'APPROACHING';
          nextRogue.roguePos = [
            lerp(76, 48, t),
            lerp(36, 26, t),
            lerp(-52, -26, t),
          ];
          nextRogue.interceptorPos = [
            lerp(46, 40, t),
            27.5,
            lerp(0, -18, t),
          ];
        } else if (p < 0.48) {
          const t = (p - 0.28) / 0.2;
          if (nextRogue.phase !== 'BREACH') {
            nextEvents = [
              buildCrossSystemEvent(
                nextSimTime,
                'drone-network',
                'global',
                'GEOFENCE BREACH! Interceptor-01 locking RF containment beam onto Rogue UAV.',
                'warning'
              ),
              ...nextEvents,
            ].slice(0, 14);
          }
          nextRogue.phase = 'BREACH';
          nextRogue.roguePos = [
            lerp(48, 30, t),
            lerp(26, 22, t),
            lerp(-26, -12, t),
          ];
          nextRogue.interceptorPos = [
            lerp(40, 32, t),
            lerp(27.5, 22.8, t),
            lerp(-18, -13, t),
          ];
        } else if (p < 0.88) {
          const t = (p - 0.48) / 0.4;
          nextRogue.phase = 'INTERCEPTING';
          nextRogue.roguePos = [
            lerp(30, 74, t),
            lerp(22, 34, t),
            lerp(-12, -50, t),
          ];
          nextRogue.interceptorPos = [
            lerp(32, 66, t),
            lerp(22.8, 33, t),
            lerp(-13, -44, t),
          ];
        } else {
          nextRogue.phase = 'ESCORTED';
          nextRogue.active = false;
          nextThreatLevel = rain > 65 ? 'monitoring' : 'clear';
          nextEvents = [
            buildCrossSystemEvent(
              nextSimTime,
              'drone-network',
              'global',
              'Rogue UAV escorted beyond 48m geofence. Airspace perimeter nominal.',
              'success'
            ),
            ...nextEvents,
          ].slice(0, 14);
          nextDecisions = [
            createDecision(
              nextSimTime,
              'AIRSPACE-GUARD-AI',
              'Threat Neutralized & Escorted',
              'Returning Interceptor-01 to high-altitude perimeter patrol.',
              99.0,
              'drone-network'
            ),
            ...nextDecisions,
          ].slice(0, 12);
        }
      } else {
        nextThreatLevel = rain > 65 ? 'monitoring' : 'clear';
      }

      if (prevGoalActive && !goalCelebrationActive) {
        nextEvents = [
          buildCrossSystemEvent(
            nextSimTime,
            'piezo-flooring',
            'global',
            'Goal Celebration kinetic burst stored in Battery Vault. Micro-grid returning to baseline.',
            'info'
          ),
          ...nextEvents,
        ].slice(0, 14);
      }

      // Periodic Thermal AI evaluation every ~4s
      const prevAiBucket = Math.floor(state.simTimeSeconds / 4);
      const nextAiBucket = Math.floor(nextSimTime / 4);
      if (nextAiBucket > prevAiBucket) {
        const thermalDecision = evaluateThermalHotspotAI(
          { ...state.droneNetwork, sectors: updatedSectors },
          { ...state.canopyWater, cisternLevelPct: nextCisternPct },
          nextSimTime
        );
        if (thermalDecision) {
          nextDecisions = [thermalDecision, ...nextDecisions].slice(0, 12);
        }
      }

      // Append telemetry sample roughly every 2.5 sim seconds
      const prevBucket = Math.floor(state.simTimeSeconds / 2.5);
      const nextBucket = Math.floor(nextSimTime / 2.5);
      let nextTelemetry = state.telemetryHistory;
      if (nextBucket > prevBucket) {
        const newPoint = {
          time: formatSimClock(nextSimTime),
          energyKw: Number(nextOutputKw.toFixed(1)),
          waterSavedL: Math.round(150 + runoffRateLitersPerSec * 1.5),
          deliveriesPerMin: Number(
            (8 + (crowd / 100) * 12 * speedMult).toFixed(1)
          ),
          thermalDeltaC: Number(clamp(28.0 - avgBowlTemp, 0.5, 7.2).toFixed(2)),
          crowdFlow: Math.round(crowd),
        };
        nextTelemetry = [...state.telemetryHistory.slice(-17), newPoint];
      }

      const nextCanopyState = {
        ...state.canopyWater,
        canopyDeployment: nextCanopy,
        canopyModeLabel,
        cisternLevelPct: nextCisternPct,
        harvestedTodayLiters: nextHarvested,
        filtrationActive,
        filtrationFlowLpm,
        status: (rain > 60 ? 'active' : 'optimal') as 'active' | 'optimal',
      };

      const nextRobotsState = {
        ...state.undergroundRobots,
        ordersInTransit: activeOrdersCount,
        completedDeliveries:
          state.undergroundRobots.completedDeliveries + completedDelta,
        avgDeliveryTimeSec: Math.round(
          clamp(220 - speedMult * 32 + (crowd > 85 ? 16 : 0), 110, 290)
        ),
        batteryReservePct: Number(avgFleetBattery.toFixed(1)),
        robots: updatedRobots,
        orders: nextOrders,
      };

      const nextDronesState = {
        ...state.droneNetwork,
        pitchTempC: Number(avgBowlTemp.toFixed(1)),
        peakHotspotTempC: Number(peakHotspotTempC.toFixed(1)),
        airspaceThreatLevel: nextThreatLevel,
        sectors: updatedSectors,
        rogueIntrusion: nextRogue,
        status: (nextRogue.active
          ? 'alert'
          : nextCanopy > 75
            ? 'standby'
            : 'optimal') as 'alert' | 'standby' | 'optimal',
      };

      const nextPiezoState = {
        ...state.piezoFlooring,
        instantOutputKw: nextOutputKw,
        cumulativeEnergyKwh: nextCumulativeKwh,
        activeTilesCount: Math.round(1600 + (crowd / 100) * 3200),
        batteryPct: Number(nextBatteryPct.toFixed(1)),
        batteryKwh: Number(nextBatteryKwh.toFixed(1)),
        sensorsLoadKw,
        lightingLoadKw,
        robotChargingLoadKw,
        goalCelebrationActive,
        goalCelebrationTimerSec: nextGoalTimer,
      };

      const iotSnapshot = simulatedIoTProvider.sampleTelemetry({
        simTimeSeconds: nextSimTime,
        canopyWater: nextCanopyState,
        undergroundRobots: nextRobotsState,
        droneNetwork: nextDronesState,
        piezoFlooring: nextPiezoState,
      });

      // Automatic Day -> Sunset -> Night cycle every ~18 sim seconds per phase
      let nextEnvMode = state.environmentMode;
      if (state.autoEnvCycle) {
        const cyclePhase = Math.floor((nextSimTime / 18) % 3);
        nextEnvMode =
          cyclePhase === 0 ? 'day' : cyclePhase === 1 ? 'sunset' : 'night';
      }

      const externalWeather = sampleExternalWeatherFeed(
        rain,
        nextEnvMode,
        nextSimTime
      );

      return {
        simTimeSeconds: nextSimTime,
        environmentMode: nextEnvMode,
        ambientNightIntensity:
          nextEnvMode === 'night' ? 1 : nextEnvMode === 'sunset' ? 0.65 : 0.15,
        canopyWater: nextCanopyState,
        undergroundRobots: nextRobotsState,
        droneNetwork: nextDronesState,
        piezoFlooring: nextPiezoState,
        iotSnapshot,
        externalWeather,
        aiDecisions: nextDecisions,
        telemetryHistory: nextTelemetry,
        events: nextEvents,
      };
    }),
}));
