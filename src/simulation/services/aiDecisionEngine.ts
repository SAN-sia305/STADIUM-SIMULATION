import type {
  AIDecision,
  CanopyWaterState,
  DroneNetworkState,
} from '../../types/stadium';
import { formatSimClock } from '../../utils/math';

let decisionSeq = 100;

export function createDecision(
  simTimeSeconds: number,
  engine: AIDecision['engine'],
  classification: string,
  action: string,
  confidencePct: number,
  targetSystem: AIDecision['targetSystem'],
  inputSignal?: string,
  detectedCondition?: string
): AIDecision {
  decisionSeq += 1;
  return {
    id: `ai-${decisionSeq}`,
    timestamp: formatSimClock(simTimeSeconds),
    engine,
    inputSignal: inputSignal ?? 'Multi-Node Telemetry Stream',
    detectedCondition: detectedCondition ?? classification,
    classification,
    action,
    confidencePct,
    targetSystem,
  };
}

/**
 * Deterministic AI Decision Engine service interface.
 * Evaluates sensor thresholds & state transitions to produce explainable autonomous responses.
 */
export function evaluateCanopyClimateAI(
  rainIntensity: number,
  autoMode: boolean
): {
  targetCoveragePct: number;
  coverageMode: CanopyWaterState['canopyModeLabel'];
} {
  if (!autoMode) {
    return { targetCoveragePct: 0, coverageMode: 'PARTIAL' };
  }
  if (rainIntensity >= 60) {
    return { targetCoveragePct: 100, coverageMode: 'FULL SEAL' };
  }
  if (rainIntensity >= 22) {
    const partial = 42 + ((rainIntensity - 22) / 38) * 36;
    return { targetCoveragePct: partial, coverageMode: 'PARTIAL' };
  }
  return { targetCoveragePct: 10, coverageMode: 'OPEN' };
}

export function classifyCoverageLabel(
  deploymentPct: number
): CanopyWaterState['canopyModeLabel'] {
  if (deploymentPct >= 85) return 'FULL SEAL';
  if (deploymentPct >= 28) return 'PARTIAL';
  return 'OPEN';
}

export function evaluateThermalHotspotAI(
  droneNetwork: DroneNetworkState,
  canopyWater: CanopyWaterState,
  simTimeSeconds: number
): AIDecision | null {
  const hottest = droneNetwork.sectors.reduce((prev, curr) =>
    curr.tempC > prev.tempC ? curr : prev
  );

  if (hottest.tempC >= 27.2 && !hottest.beingCooled) {
    if (canopyWater.cisternLevelPct < 18) {
      return createDecision(
        simTimeSeconds,
        'THERMAL-VISION-AI',
        `Hotspot ${hottest.name} (${hottest.tempC.toFixed(1)}°C) — Cistern Low`,
        'Throttling misting spray to conserve reserve greywater.',
        94.2,
        'canopy-water',
        `LWIR ${hottest.name} = ${hottest.tempC.toFixed(1)}°C | Cistern = ${canopyWater.cisternLevelPct.toFixed(0)}%`,
        'Thermal Hotspot + Low Greywater Reserve'
      );
    }
    return createDecision(
      simTimeSeconds,
      'THERMAL-VISION-AI',
      `Thermal Anomaly @ ${hottest.name} (${hottest.tempC.toFixed(1)}°C)`,
      `Redirecting cooling drone swarm for localized evaporative misting.`,
      96.8,
      'drone-network',
      `LWIR ${hottest.name} = ${hottest.tempC.toFixed(1)}°C | Crowd = ${hottest.crowdLoadPct}%`,
      'Localized Crowd Heat Threshold Exceeded (>27.2°C)'
    );
  }
  return null;
}
