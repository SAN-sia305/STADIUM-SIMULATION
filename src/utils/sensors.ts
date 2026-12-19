import type {
  SensorDefinition,
  SensorLiveReading,
  StadiumStoreState,
} from '../types/stadium';
import { clamp } from './math';

export const STADIUM_SENSORS: SensorDefinition[] = [
  // ============================================================
  // SYS-01: RAINWATER & CANOPY (6 Sensors)
  // ============================================================
  {
    id: 's1-optical-rain',
    code: 'S1-RAIN',
    name: 'Optical Rain Sensor',
    sensorType: 'IR Optical Precipitation Scatter',
    systemId: 'canopy-water',
    location: 'North-East Roof Rim (19.4m)',
    position: [22.25, 19.8, -29.01],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Detects droplet scatter and rainfall intensity in real time to trigger Climate-AI PTFE canopy sealing.',
  },
  {
    id: 's1-humidity',
    code: 'S1-HUM',
    name: 'Humidity Sensor',
    sensorType: 'Capacitive Relative Hygrometer',
    systemId: 'canopy-water',
    location: 'South-East Canopy Truss (19.4m)',
    position: [22.25, 19.8, 29.01],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Monitors bowl ambient humidity to prevent condensation and optimize evaporative drone misting.',
  },
  {
    id: 's1-barometer',
    code: 'S1-BARO',
    name: 'Barometric Pressure Sensor',
    sensorType: 'MEMS Piezoresistive Barometer',
    systemId: 'canopy-water',
    location: 'West Crown Weather Mast (19.8m)',
    position: [-44.5, 19.8, 0],
    labelOffset: [0, 2.4, 0],
    purpose:
      'Tracks atmospheric pressure drops to forecast approaching storm fronts before rainfall hits the roof.',
  },
  {
    id: 's1-water-level',
    code: 'S1-LVL',
    name: 'Water-Level Sensor',
    sensorType: 'Ultrasonic Cistern Level Gauge',
    systemId: 'canopy-water',
    location: 'Greywater Cistern A Vault (-36m, -36m)',
    position: [-36, 4.9, -36],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Measures harvested rainwater volume inside the underground storage cistern and prevents overflow.',
  },
  {
    id: 's1-flow',
    code: 'S1-FLOW',
    name: 'Flow Sensor',
    sensorType: 'Inline Hydro-Siphon Turbine Meter',
    systemId: 'canopy-water',
    location: 'North-West Downspout Intake (-16.9m, -30.7m)',
    position: [-16.9, 2.4, -30.7],
    labelOffset: [0, 2.3, 0],
    purpose:
      'Quantifies roof-gutter stormwater runoff entering the UV multi-stage filtration pipeline (L/min).',
  },
  {
    id: 's1-water-quality',
    code: 'S1-TURB',
    name: 'Water-Quality Sensor',
    sensorType: 'Optical Nephelometric Turbidity (NTU)',
    systemId: 'canopy-water',
    location: 'UV Filtration Outlet (-22m, -36m)',
    position: [-22, 2.8, -36],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Validates UV-purified water clarity (<0.35 NTU) before supplying thermal cooling misting drones.',
  },

  // ============================================================
  // SYS-02: AUTONOMOUS FOOD DELIVERY (6 Sensors)
  // ============================================================
  {
    id: 's2-lidar',
    code: 'S2-LIDR',
    name: 'LiDAR Sensor',
    sensorType: '360° Solid-State ToF LiDAR',
    systemId: 'underground-robots',
    location: 'Lead Delivery Rover Visor (Sub-Grid)',
    position: [31.5, -1.2, 0],
    labelOffset: [0, 1.9, 0],
    dynamicTarget: 'lead-robot',
    purpose:
      'Scans tunnel walls and lift shafts in 3D to ensure collision-free high-speed rover navigation.',
  },
  {
    id: 's2-optical-nav',
    code: 'S2-ONAV',
    name: 'Optical Navigation Markers',
    sensorType: 'Sub-Surface Fiducial & Mag-Guide Array',
    systemId: 'underground-robots',
    location: 'West Mag-Guide Tunnel Curve (-31.5m, -2.0m)',
    position: [-31.5, -1.8, 0],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Provides millimeter-accurate lane alignment and intersection waypoints along the elliptical tunnel ring.',
  },
  {
    id: 's2-obstacle',
    code: 'S2-OBST',
    name: 'Obstacle Detection Sensors',
    sensorType: 'Ultrasonic + Stereo Depth Curtain',
    systemId: 'underground-robots',
    location: 'South-East Dispatch Hub Portal (34m, 24m)',
    position: [34, -0.8, 24],
    labelOffset: [0, 2.4, 0],
    purpose:
      'Detects cross-traffic rovers, maintenance personnel, and debris near tunnel dispatch merge zones.',
  },
  {
    id: 's2-position',
    code: 'S2-POS',
    name: 'Position / Location Sensors',
    sensorType: 'UWB Tunnel RTLS & Lift Optical Encoder',
    systemId: 'underground-robots',
    location: 'SEC-102 Vertical Lift Shaft (22.3m, 15.9m)',
    position: [22.27, 2.0, 15.91],
    labelOffset: [0, 2.4, 0],
    purpose:
      'Tracks exact rover coordinates in the tunnel and vertical carriage elevation during shaft ascent.',
  },
  {
    id: 's2-battery',
    code: 'S2-BMS',
    name: 'Battery Monitoring Sensors',
    sensorType: 'Inductive Dock Current & SoC Telemetry',
    systemId: 'underground-robots',
    location: 'South Sub-Grid Charging Pad (0m, 22.5m)',
    position: [0, -2.0, 22.5],
    labelOffset: [0, 2.3, 0],
    purpose:
      'Monitors rover Li-ion pack State-of-Charge and piezo-fed inductive charging current to schedule dock returns.',
  },
  {
    id: 's2-seat-compartment',
    code: 'S2-SEAT',
    name: 'Seat Compartment Availability Sensor',
    sensorType: 'IR Break-Beam & Latch Hall Sensor',
    systemId: 'underground-robots',
    location: 'SEC-101 Seat Delivery Rim (31.5m, 6.4m)',
    position: [31.5, 6.4, 0],
    labelOffset: [0, 2.0, 0],
    purpose:
      'Confirms lift bay clearance, unlocks the insulated meal compartment at seat level, and verifies pickup.',
  },

  // ============================================================
  // SYS-03: DRONE COOLING & SECURITY (6 Sensors)
  // ============================================================
  {
    id: 's3-thermal-cam',
    code: 'S3-LWIR',
    name: 'Thermal / Infrared Camera',
    sensorType: 'Radiometric LWIR Camera Array (8–14 µm)',
    systemId: 'drone-network',
    location: 'North-West Bowl Thermal Mast (-24m, 11.8m)',
    position: [-24, 11.8, -17.3],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Continuously maps seating bowl surface temperatures to pinpoint crowd heat hotspots for misting drones.',
  },
  {
    id: 's3-rf-detect',
    code: 'S3-RF',
    name: 'RF Detection Sensor',
    sensorType: '2.4 / 5.8 GHz SDR Spectrum Sniffer',
    systemId: 'drone-network',
    location: 'North Geofence Perimeter (0m, 26.2m, -37m)',
    position: [0, 26.2, -37],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Identifies unauthorized drone telemetry and control links approaching the 48m stadium geofence.',
  },
  {
    id: 's3-radar',
    code: 'S3-RADR',
    name: 'Radar Sensor',
    sensorType: 'Ka-Band Micro-Doppler UAV Radar',
    systemId: 'drone-network',
    location: 'East Roof Crown Radar Mast (45.5m, 20.5m)',
    position: [45.5, 20.5, 0],
    labelOffset: [0, 2.4, 0],
    purpose:
      'Tracks 3D range, velocity, and trajectory of small aerial targets around the stadium airspace dome.',
  },
  {
    id: 's3-acoustic',
    code: 'S3-ACOU',
    name: 'Acoustic Detection Sensor',
    sensorType: 'Phased-Array Rotor Signature Mic',
    systemId: 'drone-network',
    location: 'West Geofence Rim (-48m, 26.2m)',
    position: [-48, 26.2, 0],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Corroborates RF/radar alerts by recognizing high-RPM quadcopter acoustic signatures even in RF-silent flight.',
  },
  {
    id: 's3-wind',
    code: 'S3-WIND',
    name: 'Wind-Speed Sensor',
    sensorType: '3-Axis Ultrasonic Anemometer',
    systemId: 'drone-network',
    location: 'South-East Floodlight Mast (28m, 20.4m, 19m)',
    position: [28, 20.4, 19],
    labelOffset: [0, 2.2, 0],
    purpose:
      'Measures stadium rim wind gusts to stabilize drone flight paths and pause misting during high crosswinds.',
  },
  {
    id: 's3-drone-nav',
    code: 'S3-UNAV',
    name: 'Drone Positioning & Navigation Sensors',
    sensorType: 'UWB 50 Hz Mesh + Dual-IMU + Optical Flow',
    systemId: 'drone-network',
    location: 'Security Patrol Drone #1 (Airspace 27.5m)',
    position: [46, 27.5, 0],
    labelOffset: [0, 2.0, 0],
    dynamicTarget: 'security-drone',
    purpose:
      'Maintains centimeter-level formation lock for security patrol and high-speed rogue UAV interception.',
  },

  // ============================================================
  // SYS-04: PIEZOELECTRIC ENERGY HARVESTING (5 Sensors)
  // ============================================================
  {
    id: 's4-pressure',
    code: 'S4-PRES',
    name: 'Pressure Sensors',
    sensorType: 'Capacitive Matrix Footfall Load Cells',
    systemId: 'piezo-flooring',
    location: 'South Entry Plaza Array (0m, 0.6m, 46m)',
    position: [0, 0.6, 46],
    labelOffset: [0, 2.4, 0],
    purpose:
      'Measures crowd footstep force and pedestrian density across entry plazas to predict energy yield and bowl load.',
  },
  {
    id: 's4-piezo-transducer',
    code: 'S4-PZT',
    name: 'Piezoelectric Transducers',
    sensorType: 'PZT-5H Ceramic Kinetic Harvesters',
    systemId: 'piezo-flooring',
    location: 'North Entry Plaza Array (0m, 0.6m, -46m)',
    position: [0, 0.6, -46],
    labelOffset: [0, 2.4, 0],
    purpose:
      'Converts mechanical footstep compression and goal celebration jumps directly into pulsed DC electrical energy.',
  },
  {
    id: 's4-vibration',
    code: 'S4-VIB',
    name: 'Vibration Sensors',
    sensorType: 'Tri-Axial MEMS Structural Accelerometer',
    systemId: 'piezo-flooring',
    location: 'East Transit Approach Strip (54m, 0.6m)',
    position: [54, 0.6, 0],
    labelOffset: [0, 2.3, 0],
    purpose:
      'Detects crowd resonance surges and tile structural oscillation frequencies for resonant energy tuning.',
  },
  {
    id: 's4-power-monitor',
    code: 'S4-PWR',
    name: 'Energy / Power Monitoring Sensors',
    sensorType: 'Bidirectional DC Bus & Micro-Inverter Meter',
    systemId: 'piezo-flooring',
    location: 'Micro-Grid Conduit Junction (10m, 0.9m, 40m)',
    position: [10, 0.9, 40],
    labelOffset: [0, 2.3, 0],
    purpose:
      'Meters real-time kW output, bus voltage, and load balancing between sensors, lighting, and robot charging.',
  },
  {
    id: 's4-battery',
    code: 'S4-BAT',
    name: 'Battery Monitoring Sensors',
    sensorType: '450 kWh LFP Vault BMS & Thermal Array',
    systemId: 'piezo-flooring',
    location: 'Stadium Battery Vault (18m, 3.2m, 37m)',
    position: [18, 3.2, 37],
    labelOffset: [0, 2.4, 0],
    purpose:
      'Tracks LFP cell state-of-charge, charge/discharge efficiency, and thermal safety inside the energy vault.',
  },
];

export const SENSORS_BY_ID: Record<string, SensorDefinition> = Object.fromEntries(
  STADIUM_SENSORS.map((s) => [s.id, s])
);

export function getSensorLiveReading(
  sensorId: string,
  state: StadiumStoreState
): SensorLiveReading {
  const {
    canopyWater,
    undergroundRobots,
    droneNetwork,
    piezoFlooring,
    iotSnapshot,
    externalWeather,
    environmentMode,
    simTimeSeconds,
  } = state;

  const wave = Math.sin(simTimeSeconds * 0.7);

  switch (sensorId) {
    // SYS-01
    case 's1-optical-rain':
      return {
        reading: `${iotSnapshot.rainfallMmHr.toFixed(1)} mm/h (${Math.round(canopyWater.rainIntensity)}%)`,
        status: canopyWater.rainIntensity > 45 ? 'Active' : 'Monitoring',
      };
    case 's1-humidity': {
      const baseHum = environmentMode === 'night' ? 58 : environmentMode === 'sunset' ? 52 : 46;
      const rh = Math.round(clamp(baseHum + canopyWater.rainIntensity * 0.38 + wave * 1.5, 35, 97));
      return {
        reading: `${rh}% RH`,
        status: rh > 85 ? 'Active' : 'Optimal',
      };
    }
    case 's1-barometer':
      return {
        reading: `${externalWeather.pressureHpa} hPa`,
        status: externalWeather.pressureHpa < 1002 ? 'Alert' : 'Optimal',
      };
    case 's1-water-level': {
      const litersK = Math.round((canopyWater.cisternLevelPct / 100) * 1200);
      return {
        reading: `${canopyWater.cisternLevelPct.toFixed(1)}% (${litersK} kL)`,
        status: canopyWater.cisternLevelPct > 92 ? 'Active' : 'Optimal',
      };
    }
    case 's1-flow':
      return {
        reading: `${iotSnapshot.filtrationFlowLpm} L/min`,
        status: canopyWater.filtrationActive ? 'Active' : 'Standby',
      };
    case 's1-water-quality':
      return {
        reading: `${iotSnapshot.waterPurityNtu.toFixed(2)} NTU`,
        status: iotSnapshot.waterPurityNtu < 0.45 ? 'Optimal' : 'Monitoring',
      };

    // SYS-02
    case 's2-lidar': {
      const lead = undergroundRobots.robots[0];
      const rangeM = lead?.phase === 'TUNNEL_TRANSIT' ? (4.2 + wave * 0.4).toFixed(1) : '0.8';
      return {
        reading: `${rangeM}m Clearance • 40 Hz`,
        status: lead && lead.phase !== 'IDLE_DOCK' ? 'Active' : 'Optimal',
      };
    }
    case 's2-optical-nav':
      return {
        reading: `±1.2 mm Lock • ${undergroundRobots.ordersInTransit} Active`,
        status: undergroundRobots.ordersInTransit > 0 ? 'Active' : 'Optimal',
      };
    case 's2-obstacle':
      return {
        reading: `Path Clear • ${iotSnapshot.magRailCurrentA.toFixed(1)} A Rail`,
        status: 'Optimal',
      };
    case 's2-position': {
      const lifting = undergroundRobots.robots.find(
        (r) =>
          r.phase === 'ELEVATOR_ASCENT' ||
          r.phase === 'COMPARTMENT_OPEN' ||
          r.phase === 'ELEVATOR_DESCENT'
      );
      return {
        reading: lifting
          ? `${lifting.id} @ ${(lifting.elevatorHeight * 8.4).toFixed(1)}m Lift`
          : `8 Shafts Indexed`,
        status: lifting ? 'Active' : 'Monitoring',
      };
    }
    case 's2-battery':
      return {
        reading: `Fleet Avg ${undergroundRobots.batteryReservePct.toFixed(1)}%`,
        status: undergroundRobots.batteryReservePct < 40 ? 'Alert' : 'Optimal',
      };
    case 's2-seat-compartment': {
      const openBot = undergroundRobots.robots.find((r) => r.compartmentOpenPct > 5);
      return {
        reading: openBot
          ? `${openBot.targetSectionName} OPEN (${Math.round(openBot.compartmentOpenPct)}%)`
          : `Ready • ${undergroundRobots.completedDeliveries} Delivered`,
        status: openBot ? 'Active' : 'Optimal',
      };
    }

    // SYS-03
    case 's3-thermal-cam':
      return {
        reading: `Avg ${droneNetwork.pitchTempC.toFixed(1)}°C / Peak ${droneNetwork.peakHotspotTempC.toFixed(1)}°C`,
        status: droneNetwork.peakHotspotTempC >= 27.2 ? 'Alert' : 'Optimal',
      };
    case 's3-rf-detect':
      return {
        reading: `${iotSnapshot.rfNoiseFloorDbm.toFixed(1)} dBm`,
        status: droneNetwork.rogueIntrusion.active ? 'Alert' : 'Monitoring',
      };
    case 's3-radar':
      return {
        reading: droneNetwork.rogueIntrusion.active
          ? `TARGET LOCK (${droneNetwork.rogueIntrusion.phase})`
          : `48m Dome Clear`,
        status: droneNetwork.rogueIntrusion.active ? 'Alert' : 'Active',
      };
    case 's3-acoustic':
      return {
        reading: droneNetwork.rogueIntrusion.active
          ? `UAV Rotor Match ${droneNetwork.rogueIntrusion.confidencePct}%`
          : `Ambient 62 dBA`,
        status: droneNetwork.rogueIntrusion.active ? 'Alert' : 'Monitoring',
      };
    case 's3-wind':
      return {
        reading: `${iotSnapshot.windSpeedKmh.toFixed(1)} km/h`,
        status: iotSnapshot.windSpeedKmh > 42 ? 'Alert' : 'Optimal',
      };
    case 's3-drone-nav':
      return {
        reading: droneNetwork.rogueIntrusion.active
          ? `Interceptor-01 Intercepting`
          : `UWB 50 Hz Lock • ${droneNetwork.activeSecurityDrones} Sentinels`,
        status: droneNetwork.rogueIntrusion.active
          ? 'Active'
          : droneNetwork.securityPatrolEnabled
            ? 'Active'
            : 'Standby',
      };

    // SYS-04
    case 's4-pressure':
      return {
        reading: `${iotSnapshot.footstepsPerMin.toLocaleString()} steps/m`,
        status: piezoFlooring.goalCelebrationActive ? 'Active' : 'Optimal',
      };
    case 's4-piezo-transducer':
      return {
        reading: `${piezoFlooring.instantOutputKw.toFixed(1)} kW (${piezoFlooring.activeTilesCount} tiles)`,
        status: piezoFlooring.goalCelebrationActive ? 'Active' : 'Optimal',
      };
    case 's4-vibration': {
      const hz = (2.4 + (piezoFlooring.crowdDensityPct / 100) * 3.8 + (piezoFlooring.goalCelebrationActive ? 4.2 : 0)).toFixed(1);
      return {
        reading: `${hz} Hz Peak`,
        status: piezoFlooring.goalCelebrationActive ? 'Active' : 'Monitoring',
      };
    }
    case 's4-power-monitor':
      return {
        reading: `${iotSnapshot.inverterBusVoltageV} V • ${piezoFlooring.gridFeedEfficiencyPct}% Eff`,
        status: 'Optimal',
      };
    case 's4-battery':
      return {
        reading: `${piezoFlooring.batteryPct.toFixed(1)}% (${piezoFlooring.batteryKwh.toFixed(0)} kWh)`,
        status: piezoFlooring.batteryPct < 25 ? 'Alert' : 'Optimal',
      };

    default:
      return { reading: 'Nominal', status: 'Optimal' };
  }
}
