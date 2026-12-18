import type { TelemetryDataPoint } from '../types/stadium';
import { formatSimClock } from '../utils/math';

export function createInitialTelemetryHistory(): TelemetryDataPoint[] {
  const points: TelemetryDataPoint[] = [];
  for (let i = 0; i < 12; i++) {
    const t = i * 5;
    points.push({
      time: formatSimClock(t),
      energyKw: Number((88 + Math.sin(i * 0.6) * 14).toFixed(1)),
      waterSavedL: Math.round(180 + Math.cos(i * 0.5) * 35),
      deliveriesPerMin: Number((14 + Math.sin(i * 0.8) * 3).toFixed(1)),
      thermalDeltaC: Number((3.4 + Math.cos(i * 0.4) * 0.5).toFixed(2)),
      crowdFlow: Math.round(68 + Math.sin(i * 0.5) * 12),
    });
  }
  return points;
}
