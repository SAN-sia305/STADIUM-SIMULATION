import { Bot, Camera, CloudRain, Globe, Plane, Zap } from 'lucide-react';
import { useStadiumStore } from '../../state/useStadiumStore';
import { CAMERA_PRESETS, SYSTEM_LIST } from '../../utils/constants';
import type { CameraPresetId, SystemId } from '../../types/stadium';
import { GlassPanel } from './common/GlassPanel';

const SYSTEM_ICONS: Record<SystemId, typeof Globe> = {
  overview: Globe,
  'canopy-water': CloudRain,
  'underground-robots': Bot,
  'drone-network': Plane,
  'piezo-flooring': Zap,
};

const PRESET_LIST: CameraPresetId[] = [
  'aerial-overview',
  'top-down',
  'canopy-roof',
  'underground-grid',
  'drone-airspace',
  'piezo-plaza',
  'pitch-level',
  'first-person',
];

/**
 * Floating bottom command dock:
 * - Primary navigation across Overview + 4 Smart-Stadium Systems
 * - Direct camera preset switcher for live expo demonstrations
 */
export function SystemNavigation() {
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const activeCameraPreset = useStadiumStore((s) => s.activeCameraPreset);
  const setActiveSystem = useStadiumStore((s) => s.setActiveSystem);
  const setCameraPreset = useStadiumStore((s) => s.setCameraPreset);

  const canopyDeployment = useStadiumStore((s) => s.canopyWater.canopyDeployment);
  const ordersInTransit = useStadiumStore(
    (s) => s.undergroundRobots.ordersInTransit
  );
  const pitchTempC = useStadiumStore((s) => s.droneNetwork.pitchTempC);
  const instantOutputKw = useStadiumStore(
    (s) => s.piezoFlooring.instantOutputKw
  );

  const getMicroMetric = (id: SystemId): string => {
    switch (id) {
      case 'overview':
        return '4 Systems Live';
      case 'canopy-water':
        return `${Math.round(canopyDeployment)}% Canopy`;
      case 'underground-robots':
        return `${ordersInTransit} Orders`;
      case 'drone-network':
        return `${pitchTempC.toFixed(1)} °C Bowl`;
      case 'piezo-flooring':
        return `${instantOutputKw.toFixed(0)} kW Peak`;
    }
  };

  return (
    <div className="pointer-events-none flex flex-col items-center gap-2 px-4 pb-3">
      {/* Camera Presets Strip */}
      <GlassPanel className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 px-2 py-1">
        <span className="mr-1 flex items-center gap-1 px-1.5 font-mono text-[9px] uppercase tracking-wider text-slate-400">
          <Camera className="h-3 w-3 text-cyan-400" />
          Views
        </span>
        {PRESET_LIST.map((presetId) => {
          const preset = CAMERA_PRESETS[presetId];
          const isCurrent = activeCameraPreset === presetId;
          return (
            <button
              key={presetId}
              type="button"
              onClick={() => setCameraPreset(presetId)}
              title={preset.description}
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] transition ${
                isCurrent
                  ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/50'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
              }`}
            >
              {preset.shortLabel}
            </button>
          );
        })}
      </GlassPanel>

      {/* Four Smart-Systems + Overview Dock */}
      <GlassPanel className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto p-1.5">
        {SYSTEM_LIST.map((sys) => {
          const Icon = SYSTEM_ICONS[sys.id];
          const isActive = activeSystem === sys.id;

          return (
            <button
              key={sys.id}
              type="button"
              onClick={() => setActiveSystem(sys.id, true)}
              className={`group relative flex min-w-[130px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                isActive
                  ? 'bg-slate-900/95 text-white'
                  : 'border-transparent bg-slate-900/40 text-slate-400 hover:border-slate-700/70 hover:bg-slate-900/75 hover:text-slate-200'
              }`}
              style={{
                borderColor: isActive ? sys.accentColor : undefined,
                boxShadow: isActive ? `0 0 18px ${sys.accentColor}30` : undefined,
              }}
            >
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-700/60 bg-slate-950/80 transition"
                style={{
                  color: sys.accentColor,
                  borderColor: isActive ? `${sys.accentColor}66` : undefined,
                }}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono text-[9px] font-semibold"
                    style={{ color: sys.accentColor }}
                  >
                    {sys.code}
                  </span>
                </div>
                <div className="truncate text-[11px] font-semibold">
                  {sys.shortName}
                </div>
                <div className="truncate font-mono text-[9px] text-slate-400">
                  {getMicroMetric(sys.id)}
                </div>
              </div>
            </button>
          );
        })}
      </GlassPanel>
    </div>
  );
}
