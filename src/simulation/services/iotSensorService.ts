import type {
  CanopyWaterState,
  DroneNetworkState,
  EnvironmentMode,
  ExternalWeatherFeed,
  IoTSensorSnapshot,
  PiezoFlooringState,
  UndergroundRobotsState,
} from '../../types/stadium';
import { clamp } from '../../utils/math';

export interface ISensorDataProvider {
  readonly mode: IoTSensorSnapshot['sourceMode'];
  sampleTelemetry(params: {
    simTimeSeconds: number;
    canopyWater: CanopyWaterState;
    undergroundRobots: UndergroundRobotsState;
    droneNetwork: DroneNetworkState;
    piezoFlooring: PiezoFlooringState;
  }): IoTSensorSnapshot;
}

/**
 * Deterministic simulated IoT sensor hub.
 * All readings derive mathematically from stadium physical states and harmonic drift
 * rather than arbitrary random values. Can be swapped for an MQTT/WebSocket provider.
 */
const ENV_DATA_MODE: IoTSensorSnapshot['sourceMode'] =
  import.meta.env.VITE_DATA_SOURCE_MODE === 'LIVE_API'
    ? 'LIVE_API'
    : 'SIMULATED';

export const simulatedIoTProvider: ISensorDataProvider = {
  mode: ENV_DATA_MODE,
  sampleTelemetry({
    simTimeSeconds,
    canopyWater,
    undergroundRobots,
    droneNetwork,
    piezoFlooring,
  }) {
    const rain = canopyWater.rainIntensity;
    const harmonic = Math.sin(simTimeSeconds * 0.45);
    const harmonicFast = Math.cos(simTimeSeconds * 1.1);

    const rainfallMmHr = Number(
      clamp((rain / 100) * 68 + (rain > 5 ? harmonic * 1.4 : 0), 0, 75).toFixed(1)
    );
    const windSpeedKmh = Number(
      clamp(8 + (rain / 100) * 44 + harmonicFast * 2.2, 4, 64).toFixed(1)
    );
    const filtrationFlowLpm = Math.round(canopyWater.filtrationFlowLpm);
    const waterPurityNtu = Number(
      clamp(0.28 + (rain / 100) * 0.14 - (canopyWater.filtrationActive ? 0.08 : 0), 0.12, 0.8).toFixed(2)
    );

    const activeTransitCount = undergroundRobots.robots.filter(
      (r) => r.phase !== 'IDLE_DOCK' && r.phase !== 'CHARGING'
    ).length;
    const magRailCurrentA = Number(
      (14 + activeTransitCount * 6.4 * undergroundRobots.robotSpeedMultiplier).toFixed(1)
    );

    const rfNoiseFloorDbm = Number(
      (
        -92 +
        (droneNetwork.rogueIntrusion.active ? 18 : 0) +
        harmonic * 1.5
      ).toFixed(1)
    );

    const footstepsPerMin = Math.round(
      piezoFlooring.crowdDensityPct * 145 * (piezoFlooring.goalCelebrationActive ? 1.85 : 1) +
        harmonicFast * 120
    );

    const inverterBusVoltageV = Number(
      clamp(
        48.0 + (piezoFlooring.instantOutputKw / 150) * 4.2 + (piezoFlooring.batteryPct / 100) * 1.8,
        46.5,
        56.0
      ).toFixed(1)
    );

    return {
      sourceMode: ENV_DATA_MODE,
      rainfallMmHr,
      windSpeedKmh,
      filtrationFlowLpm,
      waterPurityNtu,
      magRailCurrentA,
      rfNoiseFloorDbm,
      footstepsPerMin,
      inverterBusVoltageV,
    };
  },
};

export function sampleExternalWeatherFeed(
  rainIntensity: number,
  envMode: EnvironmentMode,
  simTimeSeconds: number
): ExternalWeatherFeed {
  const drift = Math.sin(simTimeSeconds * 0.2);
  const cloudCoverPct = Math.round(
    clamp(14 + rainIntensity * 0.82 + drift * 4, 8, 100)
  );
  const pressureHpa = Math.round(
    clamp(1018 - (rainIntensity / 100) * 26 + drift * 1.5, 984, 1026)
  );
  const uvIndex =
    envMode === 'day'
      ? Math.round(clamp(7 - (rainIntensity / 100) * 5, 1, 9))
      : envMode === 'sunset'
        ? 2
        : 0;

  return {
    sourceLabel:
      ENV_DATA_MODE === 'LIVE_API'
        ? 'CONNECTED METEOROLOGY API'
        : 'SIMULATED SATELLITE FEED',
    isSimulated: ENV_DATA_MODE !== 'LIVE_API',
    cloudCoverPct,
    pressureHpa,
    stormEtaMin:
      rainIntensity >= 60 ? 0 : rainIntensity >= 25 ? 6 : null,
    uvIndex,
  };
}
