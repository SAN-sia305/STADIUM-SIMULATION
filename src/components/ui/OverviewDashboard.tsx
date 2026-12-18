import { useEffect, useState } from 'react';
import { X, ArrowRight, Radio, Cpu } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStadiumStore } from '../../state/useStadiumStore';
import { SYSTEMS_METADATA, SYSTEM_COLORS } from '../../utils/constants';
import { GlassPanel } from './common/GlassPanel';
import { StatusBadge } from './common/StatusBadge';
import type { SystemId } from '../../types/stadium';

/**
 * Global Stadium Overview Dashboard Modal:
 * Summarizes all four smart-stadium subsystems, combined Recharts telemetry,
 * live AI Decision Engine log, and the Cross-System Event Bus.
 */
export function OverviewDashboard() {
  const [eventFilter, setEventFilter] = useState<'all' | Exclude<SystemId, 'overview'>>('all');

  const open = useStadiumStore((s) => s.showOverviewModal);
  const setOpen = useStadiumStore((s) => s.setShowOverviewModal);
  const setActiveSystem = useStadiumStore((s) => s.setActiveSystem);

  const dataSourceMode = useStadiumStore((s) => s.dataSourceMode);
  const envMode = useStadiumStore((s) => s.environmentMode);
  const externalWeather = useStadiumStore((s) => s.externalWeather);
  const canopyWater = useStadiumStore((s) => s.canopyWater);
  const undergroundRobots = useStadiumStore((s) => s.undergroundRobots);
  const droneNetwork = useStadiumStore((s) => s.droneNetwork);
  const piezoFlooring = useStadiumStore((s) => s.piezoFlooring);
  const telemetryHistory = useStadiumStore((s) => s.telemetryHistory);
  const events = useStadiumStore((s) => s.events);
  const aiDecisions = useStadiumStore((s) => s.aiDecisions);

  const systemCards: {
    id: Exclude<SystemId, 'overview'>;
    status: typeof canopyWater.status;
    primaryMetric: string;
    secondaryMetric: string;
  }[] = [
    {
      id: 'canopy-water',
      status: canopyWater.status,
      primaryMetric: `${canopyWater.canopyModeLabel} (${Math.round(canopyWater.canopyDeployment)}%)`,
      secondaryMetric: `${Math.round(canopyWater.harvestedTodayLiters).toLocaleString()} L • ${canopyWater.cisternLevelPct.toFixed(0)}% Cistern`,
    },
    {
      id: 'underground-robots',
      status: undergroundRobots.status,
      primaryMetric: `${undergroundRobots.ordersInTransit} Active • ${undergroundRobots.completedDeliveries} Done`,
      secondaryMetric: `${undergroundRobots.batteryReservePct.toFixed(1)}% Fleet Battery`,
    },
    {
      id: 'drone-network',
      status: droneNetwork.status,
      primaryMetric: `${droneNetwork.pitchTempC.toFixed(1)} °C Avg / ${droneNetwork.peakHotspotTempC.toFixed(1)} °C Peak`,
      secondaryMetric: `Airspace: ${droneNetwork.airspaceThreatLevel.toUpperCase()}`,
    },
    {
      id: 'piezo-flooring',
      status: piezoFlooring.status,
      primaryMetric: `${piezoFlooring.instantOutputKw.toFixed(1)} kW Instant`,
      secondaryMetric: `Vault: ${piezoFlooring.batteryPct.toFixed(1)}% (${piezoFlooring.batteryKwh.toFixed(0)} kWh)`,
    },
  ];

  const handleJump = (id: SystemId) => {
    setActiveSystem(id, true);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <GlassPanel className="flex max-h-[86vh] flex-col overflow-hidden">
              {/* Modal Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-slate-800 px-5 py-3.5">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-widest text-cyan-400">
                    <span>GLOBAL DIGITAL TWIN COMMAND</span>
                    <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[9px]">
                      {dataSourceMode} TELEMETRY • {envMode.toUpperCase()} MODE
                    </span>
                    <span className="hidden rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 text-[9px] text-sky-300 sm:inline">
                      SAT: {externalWeather.cloudCoverPct}% CLOUD / {externalWeather.pressureHpa} hPa
                    </span>
                  </div>
                  <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                    Aetheria Arena — Unified Systems Telemetry & AI Bus
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close overview"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-1.5 text-slate-400 transition hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-4 overflow-y-auto p-5 lg:grid-cols-12">
                {/* Left: 4 Subsystems Summary + Multi-Metric Graph */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {systemCards.map((card) => {
                      const meta = SYSTEMS_METADATA[card.id];
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => handleJump(card.id)}
                          className="group rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-left transition hover:border-slate-600 hover:bg-slate-900"
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="font-mono text-[10px] font-bold"
                              style={{ color: meta.accentColor }}
                            >
                              {meta.code}
                            </span>
                            <StatusBadge status={card.status} />
                          </div>
                          <div className="mt-1.5 flex items-center justify-between">
                            <span className="text-xs font-semibold text-white">
                              {meta.shortName}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                          </div>
                          <div className="mt-2 font-mono text-xs font-bold text-slate-100">
                            {card.primaryMetric}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400">
                            {card.secondaryMetric}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Multi-System Correlation Chart */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        Energy Output (kW) vs Water Capture (L/m)
                      </span>
                      <div className="flex items-center gap-3 font-mono text-[10px]">
                        <span className="text-emerald-400">● Piezo kW</span>
                        <span className="text-sky-400">● Water L/m</span>
                      </div>
                    </div>
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={telemetryHistory}
                          margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
                        >
                          <XAxis
                            dataKey="time"
                            tick={{ fill: '#64748b', fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: '#64748b', fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'rgba(2, 6, 23, 0.94)',
                              borderColor: 'rgba(51, 65, 85, 0.8)',
                              borderRadius: '8px',
                              fontSize: '11px',
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="energyKw"
                            name="Piezo kW"
                            stroke="#10b981"
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="waterSavedL"
                            name="Water L/m"
                            stroke="#38bdf8"
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Right: AI Decision Engine + Cross-System Event Bus */}
                <div className="flex flex-col gap-3 lg:col-span-5">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-purple-300">
                        <Cpu className="h-3.5 w-3.5" />
                        AI DECISION LOG
                      </span>
                      <span className="font-mono text-[9px] text-slate-500">
                        AUTONOMOUS
                      </span>
                    </div>
                    <div className="max-h-[155px] space-y-1.5 overflow-y-auto pr-1">
                      {aiDecisions.slice(0, 5).map((dec) => (
                        <div
                          key={dec.id}
                          className="rounded-lg border border-slate-800/80 bg-slate-950/75 p-2"
                        >
                          <div className="flex items-center justify-between font-mono text-[9px]">
                            <span className="font-semibold text-purple-300">
                              {dec.engine}
                            </span>
                            <span className="text-slate-400">
                              {dec.confidencePct.toFixed(1)}% • {dec.timestamp}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-400">
                            <span className="font-mono text-slate-500">IN:</span>{' '}
                            {dec.inputSignal}
                          </div>
                          <div className="text-[11px] font-medium text-slate-200">
                            {dec.classification} →{' '}
                            <span className="text-emerald-300">{dec.action}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-800 pb-1.5">
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-cyan-300">
                        <Radio className="h-3.5 w-3.5 animate-pulse" />
                        EVENT TIMELINE
                      </span>
                      <div className="flex items-center gap-1 font-mono text-[9px]">
                        {(
                          [
                            { id: 'all', label: 'ALL' },
                            { id: 'canopy-water', label: 'S1' },
                            { id: 'underground-robots', label: 'S2' },
                            { id: 'drone-network', label: 'S3' },
                            { id: 'piezo-flooring', label: 'S4' },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setEventFilter(f.id)}
                            className={`rounded px-1.5 py-0.5 transition ${
                              eventFilter === f.id
                                ? 'bg-cyan-500/25 text-cyan-200'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="max-h-[160px] space-y-1.5 overflow-y-auto pr-1">
                      {events
                        .filter(
                          (evt) =>
                            eventFilter === 'all' ||
                            evt.sourceSystem === eventFilter ||
                            evt.targetSystem === eventFilter
                        )
                        .map((evt) => (
                          <div
                            key={evt.id}
                            className="rounded-lg border border-slate-800/80 bg-slate-950/75 p-2"
                          >
                            <div className="flex items-center justify-between font-mono text-[9px]">
                              <span
                                className="font-semibold uppercase"
                                style={{ color: SYSTEM_COLORS[evt.sourceSystem] }}
                              >
                                {SYSTEMS_METADATA[evt.sourceSystem].code} →{' '}
                                {evt.targetSystem === 'global'
                                  ? 'ALL'
                                  : SYSTEMS_METADATA[evt.targetSystem].code}
                              </span>
                              <span className="text-slate-500">
                                {evt.timestamp}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                              {evt.message}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </GlassPanel>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
