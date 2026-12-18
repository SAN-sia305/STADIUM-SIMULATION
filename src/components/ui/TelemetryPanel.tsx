import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStadiumStore } from '../../state/useStadiumStore';
import type { SystemId } from '../../types/stadium';

interface TelemetryPanelProps {
  systemId: SystemId;
  accentColor: string;
  height?: number;
}

const METRIC_MAP: Record<
  SystemId,
  {
    key: 'energyKw' | 'waterSavedL' | 'deliveriesPerMin' | 'thermalDeltaC' | 'crowdFlow';
    label: string;
    unit: string;
  }
> = {
  overview: {
    key: 'energyKw',
    label: 'Kinetic + Smart Micro-Grid Output',
    unit: 'kW',
  },
  'canopy-water': {
    key: 'waterSavedL',
    label: 'Rainwater Capture Flow',
    unit: 'L/m',
  },
  'underground-robots': {
    key: 'deliveriesPerMin',
    label: 'Sub-Surface Order Throughput',
    unit: 'ord/m',
  },
  'drone-network': {
    key: 'thermalDeltaC',
    label: 'Active Cooling Delta',
    unit: '°C',
  },
  'piezo-flooring': {
    key: 'energyKw',
    label: 'Footstep Piezo Power Generation',
    unit: 'kW',
  },
};

/**
 * Reusable live Recharts area telemetry visualization driven by Zustand simulation history.
 */
export function TelemetryPanel({
  systemId,
  accentColor,
  height = 128,
}: TelemetryPanelProps) {
  const telemetryHistory = useStadiumStore((s) => s.telemetryHistory);
  const metric = METRIC_MAP[systemId];
  const gradientId = `grad-${systemId}`;

  return (
    <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-2.5">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          {metric.label}
        </span>
        <span
          className="font-mono text-[10px] font-semibold"
          style={{ color: accentColor }}
        >
          LIVE ({metric.unit})
        </span>
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={telemetryHistory}
            margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={accentColor} stopOpacity={0.45} />
                <stop offset="95%" stopColor={accentColor} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tick={{ fill: '#64748b', fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(2, 6, 23, 0.92)',
                borderColor: 'rgba(51, 65, 85, 0.8)',
                borderRadius: '8px',
                fontSize: '11px',
                fontFamily: 'JetBrains Mono, monospace',
              }}
              itemStyle={{ color: accentColor }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area
              type="monotone"
              dataKey={metric.key}
              stroke={accentColor}
              strokeWidth={2}
              fillOpacity={1}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
