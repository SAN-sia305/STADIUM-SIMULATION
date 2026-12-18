import type { ReactNode } from 'react';

interface TelemetryCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  accentColor?: string;
}

/**
 * Reusable live telemetry KPI readout card.
 */
export function TelemetryCard({
  label,
  value,
  unit,
  icon,
  accentColor = '#22d3ee',
}: TelemetryCardProps) {
  return (
    <div className="rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-2">
      <div className="flex items-center justify-between gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
        <span className="truncate">{label}</span>
        {icon && <span style={{ color: accentColor }}>{icon}</span>}
      </div>
      <div className="mt-1 flex items-baseline gap-1 font-mono">
        <span className="text-base font-bold text-slate-100">{value}</span>
        {unit && <span className="text-[10px] text-slate-400">{unit}</span>}
      </div>
    </div>
  );
}
