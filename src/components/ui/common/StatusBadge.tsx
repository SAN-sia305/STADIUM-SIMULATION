import type { SystemOperationalStatus } from '../../../types/stadium';

interface StatusBadgeProps {
  status: SystemOperationalStatus;
  label?: string;
}

const STATUS_CONFIG: Record<
  SystemOperationalStatus,
  { dot: string; text: string; bg: string; defaultLabel: string }
> = {
  optimal: {
    dot: 'bg-cyan-400',
    text: 'text-cyan-300',
    bg: 'bg-cyan-500/10 border-cyan-500/30',
    defaultLabel: 'OPTIMAL',
  },
  active: {
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    bg: 'bg-emerald-500/10 border-emerald-500/30',
    defaultLabel: 'ACTIVE',
  },
  standby: {
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    bg: 'bg-amber-500/10 border-amber-500/30',
    defaultLabel: 'STANDBY',
  },
  alert: {
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    bg: 'bg-rose-500/10 border-rose-500/30',
    defaultLabel: 'ALERT',
  },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${cfg.bg} ${cfg.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${cfg.dot}`} />
      {label ?? cfg.defaultLabel}
    </span>
  );
}
