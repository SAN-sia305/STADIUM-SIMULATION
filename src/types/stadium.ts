export type SystemId =
  | 'overview'
  | 'canopy-water'
  | 'underground-robots'
  | 'drone-network'
  | 'piezo-flooring';

export type SystemOperationalStatus =
  | 'optimal'
  | 'active'
  | 'standby'
  | 'alert';

export type DataSourceMode = 'SIMULATED' | 'LIVE_API';

export type EnvironmentMode = 'night' | 'sunset' | 'day';

export type CameraPresetId =
  | 'aerial-overview'
  | 'canopy-roof'
  | 'underground-grid'
  | 'drone-airspace'
  | 'piezo-plaza'
  | 'pitch-level'
  | 'top-down'
  | 'first-person';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  systemId: SystemId;
  description: string;
}

export interface SystemTechExplanation {
  aiRole: string;
  iotHardware: string;
  roboticsAndActuation: string;
  ecosystemRole: string;
}

export interface SystemMetadata {
  id: SystemId;
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  accentColor: string;
  secondaryColor: string;
  defaultCameraPreset: CameraPresetId;
  keySpecs: { label: string; value: string }[];
  crossSystemLinks: {
    targetSystem: Exclude<SystemId, 'overview'>;
    relation: string;
  }[];
  techStack: SystemTechExplanation;
}

export interface TelemetryDataPoint {
  time: string;
  energyKw: number;
  waterSavedL: number;
  deliveriesPerMin: number;
  thermalDeltaC: number;
  crowdFlow: number;
}

export interface CrossSystemEvent {
  id: string;
  timestamp: string;
  sourceSystem: Exclude<SystemId, 'overview'>;
  targetSystem: Exclude<SystemId, 'overview'> | 'global';
  message: string;
  severity: 'info' | 'success' | 'warning';
}

export interface AIDecision {
  id: string;
  timestamp: string;
  engine:
    | 'CLIMATE-AI'
    | 'LOGISTICS-AI'
    | 'THERMAL-VISION-AI'
    | 'AIRSPACE-GUARD-AI'
    | 'GRID-OPTIMIZER-AI';
  inputSignal: string;
  detectedCondition: string;
  classification: string;
  action: string;
  confidencePct: number;
  targetSystem: Exclude<SystemId, 'overview'> | 'global';
}

export interface ExternalWeatherFeed {
  sourceLabel: string;
  isSimulated: boolean;
  cloudCoverPct: number;
  pressureHpa: number;
  stormEtaMin: number | null;
  uvIndex: number;
}

export interface IoTSensorSnapshot {
  sourceMode: DataSourceMode;
  rainfallMmHr: number;
  windSpeedKmh: number;
  filtrationFlowLpm: number;
  waterPurityNtu: number;
  magRailCurrentA: number;
  rfNoiseFloorDbm: number;
  footstepsPerMin: number;
  inverterBusVoltageV: number;
}

export interface CanopyWaterState {
  status: SystemOperationalStatus;
  rainIntensity: number; // 0 to 100 %
  canopyDeployment: number; // 0 (open) to 100 (closed) %
  canopyModeLabel: 'OPEN' | 'PARTIAL' | 'FULL SEAL';
  autoMode: boolean;
  cisternLevelPct: number; // 0 to 100 %
  cisternCapacityLiters: number;
  harvestedTodayLiters: number;
  filtrationActive: boolean;
  filtrationFlowLpm: number;
  activeRainSensors: number;
}

export type RobotPhase =
  | 'IDLE_DOCK'
  | 'TUNNEL_TRANSIT'
  | 'ELEVATOR_ASCENT'
  | 'COMPARTMENT_OPEN'
  | 'ELEVATOR_DESCENT'
  | 'CHARGING';

export interface RobotUnit {
  id: string;
  label: string;
  phase: RobotPhase;
  tunnelAngle: number; // Radians along elliptical tunnel
  targetSectionIdx: number; // 0..7 corresponding to 8 lift shafts
  targetSectionName: string;
  orderId: string | null;
  orderItem: string | null;
  deliveryProgressPct: number; // 0..100
  elevatorHeight: number; // 0 (tunnel -2.2) to 1 (seat level +6.2)
  compartmentOpenPct: number; // 0..100
  batteryPct: number; // 0..100
}

export interface DeliveryOrder {
  id: string;
  sectionIdx: number;
  sectionName: string;
  item: string;
  status: 'QUEUED' | 'IN_TRANSIT' | 'LIFTING' | 'DELIVERED';
  assignedRobotId: string | null;
  createdAt: string;
}

export interface UndergroundRobotsState {
  status: SystemOperationalStatus;
  activeRobots: number;
  totalRobots: number;
  xrayTunnelMode: boolean;
  autoDispatchEnabled: boolean;
  ordersInTransit: number;
  completedDeliveries: number;
  avgDeliveryTimeSec: number;
  robotSpeedMultiplier: number;
  batteryReservePct: number;
  robots: RobotUnit[];
  orders: DeliveryOrder[];
}

export interface ThermalSector {
  idx: number;
  name: string;
  angle: number;
  tempC: number;
  crowdLoadPct: number;
  hasHotspot: boolean;
  beingCooled: boolean;
}

export interface RogueIntrusionState {
  active: boolean;
  phase: 'NONE' | 'APPROACHING' | 'BREACH' | 'INTERCEPTING' | 'ESCORTED';
  progress: number; // 0..1
  roguePos: [number, number, number];
  interceptorPos: [number, number, number];
  threatClassification: string;
  confidencePct: number;
}

export interface DroneNetworkState {
  status: SystemOperationalStatus;
  activeThermalDrones: number;
  activeSecurityDrones: number;
  coolingMistingEnabled: boolean;
  securityPatrolEnabled: boolean;
  heatmapVisible: boolean;
  geofenceVisible: boolean;
  pitchTempC: number;
  peakHotspotTempC: number;
  airspaceThreatLevel: 'clear' | 'monitoring' | 'elevated';
  droneAltitudeOffset: number;
  sectors: ThermalSector[];
  rogueIntrusion: RogueIntrusionState;
}

export interface PiezoFlooringState {
  status: SystemOperationalStatus;
  crowdDensityPct: number; // 0 to 100 %
  instantOutputKw: number;
  cumulativeEnergyKwh: number;
  activeTilesCount: number;
  gridFeedEfficiencyPct: number;
  pulseVisualizerEnabled: boolean;
  batteryPct: number;
  batteryKwh: number;
  batteryCapacityKwh: number;
  sensorsLoadKw: number;
  lightingLoadKw: number;
  robotChargingLoadKw: number;
  goalCelebrationActive: boolean;
  goalCelebrationTimerSec: number;
}

export type FollowCameraMode =
  | 'none'
  | 'drone-security'
  | 'robot-delivery'
  | 'rainwater-flow';

export type SensorLabelMode = 'contextual' | 'all' | 'off';

export type SensorSystemId = Exclude<SystemId, 'overview'>;

export type SensorOperationalStatus =
  | 'Optimal'
  | 'Active'
  | 'Monitoring'
  | 'Alert'
  | 'Standby';

export interface SensorDefinition {
  id: string;
  code: string;
  name: string;
  sensorType: string;
  systemId: SensorSystemId;
  location: string;
  position: [number, number, number];
  labelOffset?: [number, number, number];
  dynamicTarget?: 'lead-robot' | 'security-drone' | 'thermal-drone';
  purpose: string;
}

export interface SensorLiveReading {
  reading: string;
  status: SensorOperationalStatus;
}

export type TechnologyCategory =
  | 'AI and Machine Learning'
  | 'Internet of Things (IoT)'
  | 'Robotics and Automation'
  | 'Sensors and Embedded Systems'
  | 'Communication and Networking'
  | 'Cloud Computing and Data Processing'
  | 'Energy and Sustainability Technologies'
  | 'Satellite and Geospatial Technologies';

export interface TechnologyItem {
  id: string;
  name: string;
  category: TechnologyCategory;
  whereUsed: string;
  whatItDoes: string;
  contribution: string;
}

export interface StadiumStoreState {
  // Navigation & View
  activeSystem: SystemId;
  activeCameraPreset: CameraPresetId;
  cameraTransitionTrigger: number;
  followCameraMode: FollowCameraMode;
  followCameraPhase: string;
  followedRobotId: string | null;
  customCameraFocus: {
    position: [number, number, number];
    target: [number, number, number];
    trigger: number;
  } | null;
  hoveredEntityId: string | null;
  selectedEntityId: string | null;
  showOverviewModal: boolean;
  showIntroOverlay: boolean;
  guidedTourActive: boolean;
  guidedTourStep: number;
  showLabels3D: boolean;
  sensorLabelMode: SensorLabelMode;
  selectedSensorId: string | null;
  hoveredSensorId: string | null;
  showCutawayConcourse: boolean;

  // Global Simulation & Environment Controls
  dataSourceMode: DataSourceMode;
  environmentMode: EnvironmentMode;
  autoEnvCycle: boolean;
  presentationMode: boolean;
  showIoTMesh: boolean;
  simulationRunning: boolean;
  simulationSpeed: number; // 0.5, 1, 2
  ambientNightIntensity: number; // 0 to 1
  simTimeSeconds: number;

  // Subsystem States
  canopyWater: CanopyWaterState;
  undergroundRobots: UndergroundRobotsState;
  droneNetwork: DroneNetworkState;
  piezoFlooring: PiezoFlooringState;

  // IoT, Satellite, AI & Telemetry Streams
  iotSnapshot: IoTSensorSnapshot;
  externalWeather: ExternalWeatherFeed;
  aiDecisions: AIDecision[];
  telemetryHistory: TelemetryDataPoint[];
  events: CrossSystemEvent[];

  // Actions
  setActiveSystem: (system: SystemId, syncCamera?: boolean) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  triggerCameraReset: () => void;
  setFollowCameraMode: (mode: FollowCameraMode, robotId?: string | null) => void;
  exitFollowCamera: () => void;
  setFollowCameraPhase: (phase: string) => void;
  setFollowedRobotId: (robotId: string | null) => void;
  focusCameraOnPosition: (
    target: [number, number, number],
    offset?: [number, number, number]
  ) => void;
  setHoveredEntity: (id: string | null) => void;
  setSelectedEntity: (id: string | null) => void;
  setShowOverviewModal: (open: boolean) => void;
  dismissIntroOverlay: () => void;
  openIntroOverlay: () => void;
  startGuidedTour: () => void;
  stopGuidedTour: () => void;
  setGuidedTourStep: (step: number) => void;
  resetSimulation: () => void;
  toggleLabels3D: () => void;
  setSensorLabelMode: (mode: SensorLabelMode) => void;
  setSelectedSensorId: (id: string | null) => void;
  setHoveredSensorId: (id: string | null) => void;
  toggleCutawayConcourse: () => void;

  // Simulation & Environment controls
  setEnvironmentMode: (mode: EnvironmentMode) => void;
  toggleAutoEnvCycle: () => void;
  togglePresentationMode: () => void;
  toggleIoTMesh: () => void;
  toggleSimulation: () => void;
  setSimulationSpeed: (speed: number) => void;

  // System 1: Canopy & Rainwater
  setRainIntensity: (value: number) => void;
  setCanopyDeployment: (value: number) => void;
  setCanopyPreset: (preset: 'open' | 'partial' | 'full') => void;
  toggleCanopyAutoMode: () => void;

  // System 2: Underground Robots
  toggleXrayTunnelMode: () => void;
  toggleAutoDispatch: () => void;
  setRobotSpeedMultiplier: (speed: number) => void;
  createDeliveryOrder: (sectionIdx?: number, item?: string) => void;

  // System 3: Drone Network
  toggleCoolingMisting: () => void;
  toggleSecurityPatrol: () => void;
  toggleThermalHeatmap: () => void;
  toggleGeofenceShield: () => void;
  triggerThermalHotspot: (sectorIdx?: number) => void;
  triggerRogueDroneIntrusion: () => void;
  triggerWeatherStressTest: () => void;

  // System 4: Piezo Flooring
  setCrowdDensity: (value: number) => void;
  togglePiezoPulseVisualizer: () => void;
  triggerGoalCelebration: () => void;

  // Simulation Tick & Event Bus
  stepSimulation: (deltaSec: number) => void;
  emitCrossSystemEvent: (
    source: Exclude<SystemId, 'overview'>,
    target: Exclude<SystemId, 'overview'> | 'global',
    message: string,
    severity?: 'info' | 'success' | 'warning'
  ) => void;
}
