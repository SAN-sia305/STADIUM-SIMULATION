import type { SystemId, TechnologyItem } from '../types/stadium';

export const SYSTEM_TECHNOLOGIES: Record<SystemId, TechnologyItem[]> = {
  overview: [
    {
      id: 'ov-multi-agent-ai',
      name: 'Multi-Agent AI Orchestration',
      category: 'AI and Machine Learning',
      whereUsed: 'Central Halo AI Core & subsystem decision engines.',
      whatItDoes:
        'Coordinates Climate AI, Logistics AI, Thermal Vision AI, Airspace Guard, and Grid Optimizer in real time.',
      contribution:
        'Turns four independent stadium systems into a unified, self-balancing smart venue.',
    },
    {
      id: 'ov-iot-bus',
      name: 'Unified IoT Telemetry Mesh',
      category: 'Internet of Things (IoT)',
      whereUsed: '14,800 simulated spatial nodes linked across roof, bowl, tunnels, and plazas.',
      whatItDoes:
        'Streams synchronized sensor snapshots over a decoupled provider interface ready for live MQTT feeds.',
      contribution:
        'Maintains sub-18 ms state alignment between physical stadium events and the 3D digital twin.',
    },
    {
      id: 'ov-event-bus',
      name: 'Cross-System Event Bus',
      category: 'Cloud Computing and Data Processing',
      whereUsed: 'Digital twin state engine and real-time analytics timeline.',
      whatItDoes:
        'Routes alerts and resource requests (e.g., storm closure or piezo power surges) across subsystems.',
      contribution:
        'Enables automated cross-system reactions without manual operator intervention.',
    },
    {
      id: 'ov-spatial-twin',
      name: '3D Spatial Digital Twin Engine',
      category: 'Satellite and Geospatial Technologies',
      whereUsed: 'Full-arena 3D coordinate frame and external meteorology feed.',
      whatItDoes:
        'Maps live sensor coordinates, drone airspace, and satellite weather forecasts onto one spatial model.',
      contribution:
        'Gives operators and expo visitors an intuitive, single-pane situational view.',
    },
  ],

  'canopy-water': [
    {
      id: 's1-climate-ai',
      name: 'CLIMATE-AI Predictive Controller',
      category: 'AI and Machine Learning',
      whereUsed: 'Roof automation controller & storm-response engine.',
      whatItDoes:
        'Analyzes rainfall rate and pressure trends to smoothly select Open, Partial, or Full Seal roof coverage.',
      contribution:
        'Protects spectators before heavy rain arrives while minimizing unnecessary winch energy use.',
    },
    {
      id: 's1-iot-hub',
      name: 'Roof-to-Cistern IoT Telemetry Hub',
      category: 'Internet of Things (IoT)',
      whereUsed: 'Perimeter rain ring, UV filtration skid, and greywater storage cisterns.',
      whatItDoes:
        'Aggregates rain, turbidity, flow, and tank-level telemetry into automated valve and pump commands.',
      contribution:
        'Coordinates water capture with SYS-03 cooling drone reservoir demand.',
    },
    {
      id: 's1-winch-automation',
      name: 'Synchronized PTFE Canopy Winches & Valves',
      category: 'Robotics and Automation',
      whereUsed: '16 motorized translucent roof sails and hydro-siphon bypass valves.',
      whatItDoes:
        'Actuates structural membrane sails and diverts peak roof runoff into the filtration loop.',
      contribution:
        'Automates physical stadium weatherproofing and high-efficiency rainwater capture.',
    },
    {
      id: 's1-rain-turbidity-sensors',
      name: 'Optical Rain, Flow & NTU Quality Sensors',
      category: 'Sensors and Embedded Systems',
      whereUsed: 'Roof rim, downspouts, UV filtration outlet, and Cistern A.',
      whatItDoes:
        'Measures precipitation scatter, flow rate (L/min), tank level, and water clarity (NTU).',
      contribution:
        'Guarantees only clean, verified greywater reaches the cooling drone refill station.',
    },
    {
      id: 's1-fieldbus-comms',
      name: 'Weatherproof Industrial Sensor Bus',
      category: 'Communication and Networking',
      whereUsed: 'Roof truss ring and underground pump room links.',
      whatItDoes:
        'Transmits redundant sensor packets between exposed roof masts and cistern controllers.',
      contribution:
        'Keeps canopy actuation reliable even during severe electrical storms.',
    },
    {
      id: 's1-uv-harvesting',
      name: 'Multi-Stage UV Rainwater Recycling',
      category: 'Energy and Sustainability Technologies',
      whereUsed: '8 gravity hydro-siphons, UV filtration module, and 1.2M L cisterns.',
      whatItDoes:
        'Captures 94.6% of roof runoff and purifies it without harsh chemicals for reuse in cooling.',
      contribution:
        'Closes the stadium water loop and eliminates municipal potable water use for bowl cooling.',
    },
    {
      id: 's1-sat-weather',
      name: 'Satellite Meteorology & Doppler Nowcasting',
      category: 'Satellite and Geospatial Technologies',
      whereUsed: 'External weather feed & storm ETA prediction.',
      whatItDoes:
        'Combines cloud cover, barometric pressure, and regional storm tracking around stadium coordinates.',
      contribution:
        'Gives CLIMATE-AI advance warning minutes before rain reaches the arena.',
    },
  ],

  'underground-robots': [
    {
      id: 's2-logistics-ai',
      name: 'LOGISTICS-AI Fleet Dispatcher',
      category: 'AI and Machine Learning',
      whereUsed: 'Sub-surface dispatch scheduler & battery-aware routing.',
      whatItDoes:
        'Matches incoming seat orders to the closest high-battery rover and optimizes tunnel traffic flow.',
      contribution:
        'Cuts average seat delivery ETA to ~3 minutes with zero concourse crowding.',
    },
    {
      id: 's2-fleet-iot',
      name: 'Fleet & Lift Shaft IoT State Mesh',
      category: 'Internet of Things (IoT)',
      whereUsed: '48 autonomous rovers, 4 dispatch hubs, and 8 vertical lift shafts.',
      whatItDoes:
        'Streams live rover battery, phase, shaft occupancy, and food compartment latch states.',
      contribution:
        'Prevents shaft conflicts and updates digital twin order tracking in real time.',
    },
    {
      id: 's2-omni-rovers',
      name: 'Autonomous Omni-Rovers & Vertical Lifts',
      category: 'Robotics and Automation',
      whereUsed: 'Elliptical underground tunnel ring and seat-level elevator shafts.',
      whatItDoes:
        'Navigates mag-guide rails, rides vertical glass elevators, and opens insulated meal lids at seats.',
      contribution:
        'Delivers hot or chilled food directly to fans without blocking concourse walkways.',
    },
    {
      id: 's2-lidar-encoders',
      name: 'Solid-State LiDAR, Optical & Hall Sensors',
      category: 'Sensors and Embedded Systems',
      whereUsed: 'Rover front visors, mag-guide rails, lift shafts, and seat bays.',
      whatItDoes:
        'Performs 360° obstacle detection, lane tracking, lift elevation encoding, and compartment verification.',
      contribution:
        'Ensures safe, millimeter-accurate underground transit and automated seat handoff.',
    },
    {
      id: 's2-subsurface-mesh',
      name: 'Sub-Surface UWB & Leaky-Feeder Wireless',
      category: 'Communication and Networking',
      whereUsed: 'Underground concrete delivery ring and vertical lift shafts.',
      whatItDoes:
        'Provides low-latency wireless coverage and precision indoor localization beneath the seating bowl.',
      contribution:
        'Maintains uninterrupted telemetry where GPS signals cannot penetrate.',
    },
    {
      id: 's2-order-cloud',
      name: 'Real-Time Order Queue & Telemetry Pipeline',
      category: 'Cloud Computing and Data Processing',
      whereUsed: 'Fan mobile ordering queue and fleet analytics dashboard.',
      whatItDoes:
        'Processes seat orders, estimates delivery ETAs, and logs fleet utilization metrics.',
      contribution:
        'Balances kitchen hub workloads dynamically during peak halftime rushes.',
    },
    {
      id: 's2-inductive-charging',
      name: 'Piezo-Powered Inductive Fast Charging',
      category: 'Energy and Sustainability Technologies',
      whereUsed: 'Sub-grid inductive floor pads linked to SYS-04 Battery Vault.',
      whatItDoes:
        'Wirelessly recharges rover batteries using clean kinetic footstep electricity harvested above.',
      contribution:
        'Makes sub-surface food logistics zero-emission and energy self-sustaining.',
    },
  ],

  'drone-network': [
    {
      id: 's3-vision-guard-ai',
      name: 'THERMAL-VISION & AIRSPACE-GUARD AI',
      category: 'AI and Machine Learning',
      whereUsed: 'Seating thermal scanner & rogue UAV threat classifier.',
      whatItDoes:
        'Identifies crowd heat hotspots (>27.2 °C) and classifies unauthorized drones entering the airspace.',
      contribution:
        'Automates targeted fan cooling and rapid security interception without human delay.',
    },
    {
      id: 's3-swarm-iot',
      name: 'Swarm Telemetry & Cistern Link IoT',
      category: 'Internet of Things (IoT)',
      whereUsed: 'Thermal misting fleet, security sentinels, and SYS-01 water refill pad.',
      whatItDoes:
        'Synchronizes drone battery levels, mist reservoir draw, and airspace alert statuses.',
      contribution:
        'Automatically shelters bowl drones if SYS-01 detects heavy rain or roof closure.',
    },
    {
      id: 's3-hex-rotors',
      name: 'Misting Hex-Rotors & Interceptor Drones',
      category: 'Robotics and Automation',
      whereUsed: '13.2m cooling flight corridor and 27.5m security perimeter orbit.',
      whatItDoes:
        'Sprays ultra-fine evaporative cooling mist over hot sections and escorts rogue UAVs away.',
      contribution:
        'Lowers localized seating temperatures by up to 4.2 °C and secures stadium airspace.',
    },
    {
      id: 's3-lwir-rf-radar',
      name: 'LWIR Thermal, RF, Radar & Acoustic Array',
      category: 'Sensors and Embedded Systems',
      whereUsed: 'Seating masts, roof crown radar, and 48m geofence rim.',
      whatItDoes:
        'Fuses infrared heatmaps, 2.4/5.8 GHz RF sniffing, micro-Doppler radar, and rotor acoustics.',
      contribution:
        'Detects both thermal discomfort and silent or unlit intruder drones reliably.',
    },
    {
      id: 's3-uwb-mesh',
      name: '50 Hz UWB Swarm Mesh & RF Containment Link',
      category: 'Communication and Networking',
      whereUsed: 'Inter-drone collision avoidance and interceptor lock beam.',
      whatItDoes:
        'Shares real-time flight vectors across 10 drones and transmits directed containment signals.',
      contribution:
        'Prevents mid-air collisions and safely neutralizes unauthorized UAVs without kinetic force.',
    },
    {
      id: 's3-heatmap-analytics',
      name: 'Sector Thermal Heatmap Stream Engine',
      category: 'Cloud Computing and Data Processing',
      whereUsed: '8-sector stadium bowl temperature telemetry.',
      whatItDoes:
        'Aggregates crowd density from SYS-04 and LWIR readings to predict rising heat zones.',
      contribution:
        'Positions cooling drones proactively before spectators feel heat stress.',
    },
    {
      id: 's3-geofence-gnss',
      name: '48m 3D Geofenced Airspace Dome',
      category: 'Satellite and Geospatial Technologies',
      whereUsed: 'Stadium-wide virtual perimeter shield & RTK positioning.',
      whatItDoes:
        'Defines strict 3D GPS/RTK exclusion boundaries and tracks intruder trajectories in world coordinates.',
      contribution:
        'Enforces automated breach detection and safe escort corridors outside the arena.',
    },
    {
      id: 's3-evap-cooling',
      name: 'Greywater Evaporative Micro-Misting',
      category: 'Energy and Sustainability Technologies',
      whereUsed: '6 ultrasonic misting drones fed by UV-filtered rainwater.',
      whatItDoes:
        'Uses harvested rainwater instead of energy-heavy mechanical air conditioning across open tiers.',
      contribution:
        'Delivers targeted comfort at a fraction of traditional HVAC energy consumption.',
    },
  ],

  'piezo-flooring': [
    {
      id: 's4-grid-ai',
      name: 'GRID-OPTIMIZER-AI Load Balancer',
      category: 'AI and Machine Learning',
      whereUsed: 'Battery Vault controller & stadium micro-grid bus.',
      whatItDoes:
        'Predicts crowd footfall surges and dynamically allocates energy across sensors, lights, and robot docks.',
      contribution:
        'Maximizes clean energy utilization and prevents grid peaks during match kickoffs and goals.',
    },
    {
      id: 's4-bms-iot',
      name: 'Smart Tile & LFP Vault IoT Network',
      category: 'Internet of Things (IoT)',
      whereUsed: '8,400 m² entry plazas and 450 kWh LFP Battery Vault.',
      whatItDoes:
        'Streams tile power output, DC bus voltage, and battery state-of-charge at 10 Hz.',
      contribution:
        'Feeds crowd density insights to SYS-03 Thermal AI and power readiness to SYS-02 robots.',
    },
    {
      id: 's4-inverter-actuation',
      name: 'Automated DC Micro-Inverters & Vault Relays',
      category: 'Robotics and Automation',
      whereUsed: 'Underground power conduits and automated solid-state transfer switches.',
      whatItDoes:
        'Rectifies pulsed footstep voltages into regulated 48V DC power and routes goal-celebration bursts.',
      contribution:
        'Maintains 96.2% conversion efficiency from unpredictable crowd motion to usable electricity.',
    },
    {
      id: 's4-pzt-mems',
      name: 'PZT Ceramic, Pressure & Vibration Sensors',
      category: 'Sensors and Embedded Systems',
      whereUsed: 'South, North, East, and West entry plaza tile arrays.',
      whatItDoes:
        'Captures mechanical footstep pressure, vibration frequency, and electrical energy yield per tile.',
      contribution:
        'Monitors tile health while converting every fan step into measurable clean energy.',
    },
    {
      id: 's4-powerline-comms',
      name: 'Sub-Floor CAN & Power-Line Telemetry',
      category: 'Communication and Networking',
      whereUsed: 'High-density plaza tile matrices and underground conduit junctions.',
      whatItDoes:
        'Collects data from thousands of tile clusters over noise-immune industrial buses.',
      contribution:
        'Keeps kinetic telemetry accurate even during 240+ kW goal-celebration surges.',
    },
    {
      id: 's4-energy-analytics',
      name: 'Real-Time Micro-Grid Telemetry Processing',
      category: 'Cloud Computing and Data Processing',
      whereUsed: 'Cumulative kWh ledger and live energy-vs-load charts.',
      whatItDoes:
        'Tracks instant generation against IoT, lighting, and robot-charging demand over time.',
      contribution:
        'Verifies net energy-positive stadium operation for sustainability reporting.',
    },
    {
      id: 's4-kinetic-lfp',
      name: 'Piezoelectric Kinetic Harvesting & LFP Storage',
      category: 'Energy and Sustainability Technologies',
      whereUsed: 'Plaza PZT-5H tile modules and 450 kWh Lithium Iron Phosphate Vault.',
      whatItDoes:
        'Harvests clean electricity from fan movement and stores surplus bursts safely without cobalt.',
      contribution:
        'Powers stadium IoT sensors, architectural lighting, and autonomous delivery robots cleanly.',
    },
  ],
};
