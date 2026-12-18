import type { CrossSystemEvent, SystemId } from '../../types/stadium';
import { formatSimClock } from '../../utils/math';

let eventSeq = 200;

export function buildCrossSystemEvent(
  simTimeSeconds: number,
  sourceSystem: Exclude<SystemId, 'overview'>,
  targetSystem: Exclude<SystemId, 'overview'> | 'global',
  message: string,
  severity: CrossSystemEvent['severity'] = 'info'
): CrossSystemEvent {
  eventSeq += 1;
  return {
    id: `evt-${eventSeq}`,
    timestamp: formatSimClock(simTimeSeconds),
    sourceSystem,
    targetSystem,
    message,
    severity,
  };
}
