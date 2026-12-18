import type { CameraPreset, CameraPresetId, SystemId, SystemMetadata } from '../types/stadium';

export const STADIUM_DIMENSIONS = {
  outerRadiusX: 46,
  outerRadiusZ: 34,
  innerBowlRadiusX: 31,
  innerBowlRadiusZ: 21,
  pitchLength: 42,
  pitchWidth: 26,
  roofHeight: 19.5,
  concourseHeight: 5.5,
  undergroundDepth: -3.2,
  plazaRadius: 68,
} as const;

export const STADIUM_SECTIONS = Array.from({ length: 8 }, (_, idx) => {
  const angle = (idx / 8) * Math.PI * 2;
  const names = [
    'SEC-101 East Main',
    'SEC-102 South-East',
    'SEC-103 South Goal',
    'SEC-104 South-West',
    'SEC-105 West VIP',
    'SEC-106 North-West',
    'SEC-107 North Goal',
    'SEC-108 North-East',
  ];
  return {
    idx,
    name: names[idx],
    shortName: names[idx].split(' ')[0],
    angle,
    shaftPos: [Math.cos(angle) * 31.5, 1.5, Math.sin(angle) * 22.5] as [
      number,
      number,
      number,
    ],
  };
});

export const MENU_ITEMS = [
  'Hydro-Grown Wrap & Electrolyte',
  'Arena Fusion Bento Box',
  'Zero-Carbon Smash Burger',
  'Chilled Matcha & Hydration Pack',
] as const;

export const SYSTEM_COLORS: Record<SystemId, string> = {
  overview: '#22d3ee',
  'canopy-water': '#38bdf8',
  'underground-robots': '#f59e0b',
  'drone-network': '#a855f7',
  'piezo-flooring': '#10b981',
};

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  'aerial-overview': {
    id: 'aerial-overview',
    label: 'Aerial Digital Twin',
    shortLabel: 'Aerial',
    position: [64, 44, 68],
    target: [0, 4, 0],
    systemId: 'overview',
    description:
      'Full 360° command perspective of Aetheria Arena and surrounding smart plaza.',
  },
  'canopy-roof': {
    id: 'canopy-roof',
    label: 'Smart Canopy & Hydro-Filtration',
    shortLabel: 'Canopy',
    position: [38, 34, 46],
    target: [0, 14, -8],
    systemId: 'canopy-water',
    description:
      'Elevated angle inspecting retractable membrane sails, acoustic rain sensors, UV filtration, and cisterns.',
  },
  'underground-grid': {
    id: 'underground-grid',
    label: 'Sub-Surface Logistics Grid',
    shortLabel: 'Sub-Grid',
    position: [34, 18, 42],
    target: [0, -1, 0],
    systemId: 'underground-robots',
    description:
      'X-ray tactical view into underground autonomous delivery tunnels, lift shafts, and seat-level transfer.',
  },
  'drone-airspace': {
    id: 'drone-airspace',
    label: 'Thermal & Security Airspace',
    shortLabel: 'Airspace',
    position: [-42, 32, 46],
    target: [0, 13, 0],
    systemId: 'drone-network',
    description:
      'Mid-air vantage tracking seating thermal heatmaps, misting drones, and geofenced interceptor patrols.',
  },
  'piezo-plaza': {
    id: 'piezo-plaza',
    label: 'Piezoelectric Plaza & Battery Vault',
    shortLabel: 'Piezo Plaza',
    position: [38, 17, 56],
    target: [0, 1.5, 34],
    systemId: 'piezo-flooring',
    description:
      'Concourse & South Gate plaza view showing footstep tiles, energy conduits, and stadium battery storage.',
  },
  'pitch-level': {
    id: 'pitch-level',
    label: 'Field & Bowl Immersion',
    shortLabel: 'Pitch',
    position: [-26, 9, 0],
    target: [12, 4, 0],
    systemId: 'overview',
    description:
      'Inside the illuminated bowl looking across the smart turf, seating tiers, and halo scoreboard.',
  },
  'top-down': {
    id: 'top-down',
    label: 'Top-Down Architectural Plan',
    shortLabel: 'Top Plan',
    position: [0, 96, 6],
    target: [0, 0, 0],
    systemId: 'overview',
    description:
      'Orthographic-style overhead plan revealing roof trusses, thermal heatmap rings, and plaza arrays.',
  },
  'first-person': {
    id: 'first-person',
    label: 'First-Person Concourse Walk',
    shortLabel: '1st Person',
    position: [0, 2.2, 54],
    target: [0, 6.5, 0],
    systemId: 'piezo-flooring',
    description:
      'Human-scale arrival perspective walking across the South Piezo Plaza toward the illuminated main gate.',
  },
};

export const SYSTEMS_METADATA: Record<SystemId, SystemMetadata> = {
  overview: {
    id: 'overview',
    code: 'SYS-00',
    name: 'Aetheria Arena Core',
    shortName: 'Overview',
    tagline: 'Unified Smart-Stadium Digital Twin Command',
    description:
      'Event-driven spatial orchestration linking micro-climate canopy control, sub-surface autonomous logistics, AI thermal/security drones, and kinetic crowd energy harvesting.',
    accentColor: '#22d3ee',
    secondaryColor: '#3b82f6',
    defaultCameraPreset: 'aerial-overview',
    keySpecs: [
      { label: 'Capacity', value: '62,000 Seats' },
      { label: 'IoT Telemetry Nodes', value: '14,800 Active' },
      { label: 'Net Carbon Target', value: 'Energy Positive' },
      { label: 'Twin Sync Latency', value: '< 18 ms' },
    ],
    crossSystemLinks: [
      {
        targetSystem: 'canopy-water',
        relation: 'Weather telemetry drives drone flight ceilings & canopy closure',
      },
      {
        targetSystem: 'piezo-flooring',
        relation: 'Kinetic plaza output powers IoT sensors, lighting & robot docks',
      },
    ],
    techStack: {
      aiRole:
        'Multi-agent orchestration coordinates Climate AI, Logistics VRP, Thermal Vision CNN, Airspace Guard, and Micro-Grid Optimizer.',
      iotHardware:
        'Simulated 14,800-node spatial mesh using decoupled ISensorDataProvider adapters ready for live MQTT/WebSocket feeds.',
      roboticsAndActuation:
        '48 sub-surface omni-bots, 10 aerial hex-rotors, 16 motorized PTFE roof sails, and dynamic LED micro-grid routing.',
      ecosystemRole:
        'Acts as the central digital twin state bus translating physical sensor changes into synchronized 3D & telemetry actions.',
    },
  },
  'canopy-water': {
    id: 'canopy-water',
    code: 'SYS-01',
    name: 'Smart Rain & Canopy Hydro-Loop',
    shortName: 'Canopy & Water',
    tagline: 'Predictive Precipitation Capture & Adaptive PTFE Roof',
    description:
      'Perimeter Doppler & acoustic rain sensors drive Climate-AI partial or full canopy deployment while siphoning stormwater through UV multi-stage filtration into 1.2M-liter cisterns.',
    accentColor: '#38bdf8',
    secondaryColor: '#0284c7',
    defaultCameraPreset: 'canopy-roof',
    keySpecs: [
      { label: 'Deployment Modes', value: 'Open / Partial / Full' },
      { label: 'Capture Efficiency', value: '94.6% Runoff' },
      { label: 'Cistern Capacity', value: '1,200,000 L' },
      { label: 'Filtration Purity', value: '< 0.35 NTU UV' },
    ],
    crossSystemLinks: [
      {
        targetSystem: 'drone-network',
        relation: 'Supplies filtered cistern water to thermal misting drones & enforces roof shelter hold',
      },
      {
        targetSystem: 'piezo-flooring',
        relation: 'UV filtration pumps and motorized canopy winches draw clean micro-grid power',
      },
    ],
    techStack: {
      aiRole:
        'CLIMATE-AI classifies precipitation rate and wind gusts to smoothly choose Open (10%), Partial (42–78%), or Full Seal (100%) coverage.',
      iotHardware:
        '12 roof-ring acoustic/Doppler rain detectors, flow-rate turbines (L/min), and optical turbidity sensors (NTU).',
      roboticsAndActuation:
        '16 synchronized linear roof winches, 8 gravity hydro-siphon downspouts, and automated UV multi-stage filtration valves.',
      ecosystemRole:
        'Harvested rainwater directly refills the aerial thermal misting fleet, closing the arena cooling water loop.',
    },
  },
  'underground-robots': {
    id: 'underground-robots',
    code: 'SYS-02',
    name: 'Sub-Surface Autonomous Delivery',
    shortName: 'Underground Bots',
    tagline: 'Zero-Congestion Sub-Concourse Culinary Logistics',
    description:
      'Autonomous rovers receive AI-dispatched seat orders, navigate a subterranean mag-guide tunnel ring, ascend vertical glass elevator shafts, and open insulated compartments at seat level.',
    accentColor: '#f59e0b',
    secondaryColor: '#ea580c',
    defaultCameraPreset: 'underground-grid',
    keySpecs: [
      { label: 'Active Fleet', value: '6 Tracked / 48 Total' },
      { label: 'Lift Shafts', value: '8 Section Elevators' },
      { label: 'Avg Seat ETA', value: '3 min 12 sec' },
      { label: 'Inductive Dock', value: 'Piezo-Powered 22kW' },
    ],
    crossSystemLinks: [
      {
        targetSystem: 'piezo-flooring',
        relation: 'Inductive charging pads draw stored energy directly from Plaza Piezo Battery Bank',
      },
      {
        targetSystem: 'canopy-water',
        relation: 'Sub-surface routing keeps food transit 100% weatherproof during storms',
      },
    ],
    techStack: {
      aiRole:
        'LOGISTICS-AI assigns queued section orders to optimal idle/high-battery rovers and triggers low-battery dock rerouting.',
      iotHardware:
        'Mag-guide Hall-effect rail sensors, inductive pad current meters, lift shaft optical encoders, and food-pod thermal probes.',
      roboticsAndActuation:
        'Omni-directional thermal rovers with synchronized vertical elevator carriages and motorized top-hinge delivery compartments.',
      ecosystemRole:
        'Converts crowd footfall energy harvested at entry gates into zero-emission culinary logistics beneath the bowl.',
    },
  },
  'drone-network': {
    id: 'drone-network',
    code: 'SYS-03',
    name: 'AI Drone Cooling & Security Network',
    shortName: 'Drone Network',
    tagline: 'Thermal Heatmap Misting & Geofenced Airspace Shield',
    description:
      'Thermal Vision AI scans seating heatmaps to dispatch localized misting drones onto crowd hotspots, while Airspace Guard AI patrols a geofenced dome and intercepts rogue UAVs.',
    accentColor: '#a855f7',
    secondaryColor: '#6366f1',
    defaultCameraPreset: 'drone-airspace',
    keySpecs: [
      { label: 'Thermal Cooling', value: '-4.2 °C Localized' },
      { label: 'Geofence Radius', value: '48 m Smart Dome' },
      { label: 'Swarm Mesh', value: 'UWB 50 Hz Lock' },
      { label: 'Mist Source', value: 'SYS-01 Cistern' },
    ],
    crossSystemLinks: [
      {
        targetSystem: 'canopy-water',
        relation: 'Draws UV-filtered rainwater from Cisterns; pauses bowl misting if canopy seals > 75%',
      },
      {
        targetSystem: 'piezo-flooring',
        relation: 'Crowd density telemetry from piezo tiles feeds sector thermal hotspot prediction',
      },
    ],
    techStack: {
      aiRole:
        'THERMAL-VISION-AI detects seating hotspots (>27.2°C) for mist targeting; AIRSPACE-GUARD-AI classifies rogue UAV intrusions & scrambles interceptors.',
      iotHardware:
        'LWIR thermal camera arrays per sector, UWB precision localization beacons, and 2.4/5.8 GHz RF spectrum sniffers.',
      roboticsAndActuation:
        '6 ultrasonic micro-misting hex-rotors + 4 high-speed security interceptor drones operating inside a 48m geofenced dome.',
      ecosystemRole:
        'Bridges crowd footfall heat data and harvested rainwater into active comfort and perimeter security.',
    },
  },
  'piezo-flooring': {
    id: 'piezo-flooring',
    code: 'SYS-04',
    name: 'Piezoelectric Harvesting Flooring',
    shortName: 'Piezo Flooring',
    tagline: 'Kinetic Crowd Footstep Micro-Grid & Battery Vault',
    description:
      'Thousands of PZT ceramic tiles under entry plazas convert crowd footsteps and Goal Celebration surges into DC electricity, charging a stadium battery vault that powers sensors, lighting, and robots.',
    accentColor: '#10b981',
    secondaryColor: '#14b8a6',
    defaultCameraPreset: 'piezo-plaza',
    keySpecs: [
      { label: 'Active Tile Area', value: '8,400 m²' },
      { label: 'Battery Vault', value: '450 kWh LFP' },
      { label: 'Peak Goal Surge', value: '240+ kW Burst' },
      { label: 'Inverter Efficiency', value: '96.2% DC Bus' },
    ],
    crossSystemLinks: [
      {
        targetSystem: 'underground-robots',
        relation: 'Battery vault feeds high-efficiency inductive fast-charging docks in Sub-Grid',
      },
      {
        targetSystem: 'drone-network',
        relation: 'Footstep density telemetry alerts Thermal AI to rising crowd heat before peaks',
      },
    ],
    techStack: {
      aiRole:
        'GRID-OPTIMIZER-AI balances real-time kinetic harvest against IoT sensor, lighting, and robot-charging loads via the 450 kWh battery bank.',
      iotHardware:
        'PZT piezoelectric pressure transducers, footstep impulse counters, DC bus voltage sensors, and bidirectional micro-inverters.',
      roboticsAndActuation:
        'Instanced kinetic energy tiles, animated underground power conduits, modular Battery Vault, and Goal Celebration lighting sync.',
      ecosystemRole:
        'Serves as the clean energy backbone powering stadium IoT nodes, architectural lighting, and autonomous delivery docks.',
    },
  },
};

export const SYSTEM_LIST: SystemMetadata[] = [
  SYSTEMS_METADATA.overview,
  SYSTEMS_METADATA['canopy-water'],
  SYSTEMS_METADATA['underground-robots'],
  SYSTEMS_METADATA['drone-network'],
  SYSTEMS_METADATA['piezo-flooring'],
];

export interface GuidedTourStep {
  step: number;
  systemId: SystemId;
  presetId: CameraPresetId;
  title: string;
  narration: string;
  highlightActionLabel: string;
}

export const GUIDED_TOUR_STEPS: GuidedTourStep[] = [
  {
    step: 0,
    systemId: 'overview',
    presetId: 'aerial-overview',
    title: 'Unified Smart-Stadium Ecosystem',
    narration:
      'Welcome to Aetheria Arena. Four autonomous systems share live IoT telemetry and AI orchestration to achieve energy-positive stadium operations.',
    highlightActionLabel: 'Full 360° Digital Twin Overview',
  },
  {
    step: 1,
    systemId: 'canopy-water',
    presetId: 'canopy-roof',
    title: 'Smart Rain & Canopy Hydro-Loop',
    narration:
      'CLIMATE-AI detects approaching rain via roof Doppler sensors, seals the PTFE membrane sails, and siphons runoff through UV filtration into cisterns that feed cooling drones.',
    highlightActionLabel: 'Auto Rain & Canopy Seal Active',
  },
  {
    step: 2,
    systemId: 'underground-robots',
    presetId: 'underground-grid',
    title: 'Sub-Surface Autonomous Food Delivery',
    narration:
      'LOGISTICS-AI routes culinary rovers through a weatherproof underground mag-guide ring, lifting meals up vertical glass shafts to seat level.',
    highlightActionLabel: 'Order Dispatched to SEC-101',
  },
  {
    step: 3,
    systemId: 'drone-network',
    presetId: 'drone-airspace',
    title: 'AI Thermal Cooling & Airspace Shield',
    narration:
      'THERMAL-VISION-AI targets crowd heat hotspots with cistern-fed misting drones while AIRSPACE-GUARD-AI intercepts unauthorized UAVs at the 48m geofence.',
    highlightActionLabel: 'Hotspot + Interceptor Active',
  },
  {
    step: 4,
    systemId: 'piezo-flooring',
    presetId: 'piezo-plaza',
    title: 'Piezoelectric Kinetic Micro-Grid',
    narration:
      'Crowd footsteps and Goal Celebration bursts generate clean DC electricity through PZT plaza tiles, charging the 450 kWh Battery Vault and robot inductive docks.',
    highlightActionLabel: 'Goal Celebration Kinetic Surge',
  },
];
