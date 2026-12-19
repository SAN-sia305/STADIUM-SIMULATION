import { Crosshair, MapPin, Radio, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShallow } from 'zustand/react/shallow';
import { useStadiumStore } from '../../state/useStadiumStore';
import { SYSTEM_COLORS, SYSTEMS_METADATA } from '../../utils/constants';
import { SENSORS_BY_ID, getSensorLiveReading } from '../../utils/sensors';
import { GlassPanel } from './common/GlassPanel';

const STATUS_CLASSES: Record<string, string> = {
  Optimal: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Active: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  Monitoring: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  Standby: 'border-slate-600/50 bg-slate-800/70 text-slate-300',
  Alert: 'border-rose-500/50 bg-rose-500/20 text-rose-300',
};

/**
 * Floating detailed inspector card shown when a visitor clicks any 3D sensor marker
 * or selects a sensor from a system's sensor directory.
 */
export function SensorInspectorCard() {
  const selectedSensorId = useStadiumStore((s) => s.selectedSensorId);
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const setSelectedSensorId = useStadiumStore((s) => s.setSelectedSensorId);
  const setActiveSystem = useStadiumStore((s) => s.setActiveSystem);
  const focusCameraOnPosition = useStadiumStore(
    (s) => s.focusCameraOnPosition
  );

  const sensor = selectedSensorId ? SENSORS_BY_ID[selectedSensorId] : null;
  const liveInfo = useStadiumStore(
    useShallow((s) => (sensor ? getSensorLiveReading(sensor.id, s) : null))
  );

  if (!sensor || !liveInfo) return null;

  const accent = SYSTEM_COLORS[sensor.systemId];
  const sysMeta = SYSTEMS_METADATA[sensor.systemId];

  return (
    <AnimatePresence>
      <motion.div
        key={sensor.id}
        initial={{ opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -14 }}
        transition={{ duration: 0.18 }}
        className="pointer-events-auto ml-4 mt-2 w-[285px] sm:w-[320px]"
      >
        <GlassPanel accentColor={accent} className="p-3.5">
          <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="rounded px-1.5 py-0.5 font-mono text-[9px] font-bold"
                  style={{
                    color: accent,
                    backgroundColor: `${accent}1f`,
                    border: `1px solid ${accent}55`,
                  }}
                >
                  {sysMeta.code} • {sensor.code}
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                    STATUS_CLASSES[liveInfo.status] ?? STATUS_CLASSES.Optimal
                  }`}
                >
                  {liveInfo.status}
                </span>
              </div>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xs font-bold text-white">
                {sensor.name}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close sensor inspector"
              onClick={() => setSelectedSensorId(null)}
              className="rounded p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 space-y-2 text-[11px]">
            {/* Live Simulated Reading */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/75 px-2.5 py-2">
              <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-400">
                <Radio className="h-3 w-3" style={{ color: accent }} />
                Current Simulated Reading
              </div>
              <div
                className="mt-0.5 font-mono text-xs font-bold"
                style={{ color: accent }}
              >
                {liveInfo.reading}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                  Sensor Type
                </span>
                <div className="text-[11px] font-medium text-slate-200">
                  {sensor.sensorType}
                </div>
              </div>
              <div>
                <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500">
                  <MapPin className="h-2.5 w-2.5" />
                  Physical Location
                </span>
                <div className="text-[11px] text-slate-300">
                  {sensor.location}
                </div>
              </div>
              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                  Purpose
                </span>
                <p className="text-[11px] leading-snug text-slate-300">
                  {sensor.purpose}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5 border-t border-slate-800/80 pt-2">
            <button
              type="button"
              onClick={() => focusCameraOnPosition(sensor.position, [11, 7, 13])}
              className="flex flex-1 items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-900/80 px-2 py-1 font-mono text-[10px] text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <Crosshair className="h-3 w-3" />
              Locate in 3D
            </button>
            {activeSystem !== sensor.systemId && (
              <button
                type="button"
                onClick={() => setActiveSystem(sensor.systemId, true)}
                className="rounded-md border px-2 py-1 font-mono text-[10px] font-semibold transition"
                style={{
                  borderColor: `${accent}66`,
                  backgroundColor: `${accent}1a`,
                  color: accent,
                }}
              >
                Open {sysMeta.code}
              </button>
            )}
          </div>
        </GlassPanel>
      </motion.div>
    </AnimatePresence>
  );
}
