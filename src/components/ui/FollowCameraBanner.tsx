import {
  AlertTriangle,
  Bot,
  CloudRain,
  Crosshair,
  LogOut,
  Plane,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStadiumStore } from '../../state/useStadiumStore';
import { SYSTEM_COLORS } from '../../utils/constants';
import { GlassPanel } from './common/GlassPanel';
import { followTargets } from '../canvas/followCameraTargets';

/**
 * Floating HUD banner shown while any Follow Camera mode is active.
 * Displays live tracking phase, quick demo actions, and a prominent Exit button.
 */
export function FollowCameraBanner() {
  const followCameraMode = useStadiumStore((s) => s.followCameraMode);
  const followCameraPhase = useStadiumStore((s) => s.followCameraPhase);
  const followedRobotId = useStadiumStore((s) => s.followedRobotId);
  const rogueActive = useStadiumStore(
    (s) => s.droneNetwork.rogueIntrusion.active
  );
  const robots = useStadiumStore((s) => s.undergroundRobots.robots);

  const exitFollowCamera = useStadiumStore((s) => s.exitFollowCamera);
  const triggerRogueDroneIntrusion = useStadiumStore(
    (s) => s.triggerRogueDroneIntrusion
  );
  const createDeliveryOrder = useStadiumStore((s) => s.createDeliveryOrder);

  const isActive = followCameraMode !== 'none';

  const config =
    followCameraMode === 'drone-security'
      ? {
          title: 'FOLLOW CAM // SECURITY DRONE',
          accent: rogueActive ? '#ef4444' : SYSTEM_COLORS['drone-network'],
          icon: Plane,
          subtitle: rogueActive
            ? 'Tracking Interceptor-01 closing on Rogue UAV'
            : 'Tracking perimeter security sentinel patrol',
        }
      : followCameraMode === 'robot-delivery'
        ? {
            title: 'FOLLOW CAM // DELIVERY ROVER',
            accent: SYSTEM_COLORS['underground-robots'],
            icon: Bot,
            subtitle: 'Sub-surface tunnel → vertical shaft → seat lid',
          }
        : {
            title: 'FOLLOW CAM // RAINWATER FLOW',
            accent: SYSTEM_COLORS['canopy-water'],
            icon: CloudRain,
            subtitle: 'Roof gutter → downspout → UV filtration → cistern fill',
          };

  const Icon = config.icon;
  const activeBot =
    robots.find((r) => r.id === followedRobotId) ?? robots[0];

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="pointer-events-auto ml-4 mt-2 max-w-sm"
        >
          <GlassPanel accentColor={config.accent} className="p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Crosshair
                    className="h-3.5 w-3.5 animate-pulse"
                    style={{ color: config.accent }}
                  />
                  <span
                    className="font-mono text-[10px] font-bold tracking-wider"
                    style={{ color: config.accent }}
                  >
                    {config.title}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold text-white">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  <span className="truncate">
                    {followCameraPhase || config.subtitle}
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] text-slate-400">
                  {config.subtitle}
                </div>
              </div>

              <button
                type="button"
                onClick={exitFollowCamera}
                className="flex shrink-0 items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-1 font-mono text-[10px] font-semibold text-rose-200 transition hover:bg-rose-500/30"
                title="Return to Default Stadium View (Esc)"
              >
                <LogOut className="h-3 w-3" />
                Exit
              </button>
            </div>

            {/* Scenario-specific quick interactions */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-2">
              {followCameraMode === 'drone-security' && !rogueActive && (
                <button
                  type="button"
                  onClick={triggerRogueDroneIntrusion}
                  className="flex items-center gap-1 rounded border border-rose-500/50 bg-rose-500/20 px-2 py-1 font-mono text-[10px] font-semibold text-rose-200 transition hover:bg-rose-500/30"
                >
                  <AlertTriangle className="h-3 w-3" />
                  Simulate Rogue UAV Interception
                </button>
              )}

              {followCameraMode === 'robot-delivery' && activeBot && (
                <div className="flex w-full items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-amber-300">
                    {activeBot.id}
                    {activeBot.orderItem ? ` • ${activeBot.orderItem}` : ''}
                  </span>
                  {activeBot.phase === 'IDLE_DOCK' && (
                    <button
                      type="button"
                      onClick={() => createDeliveryOrder()}
                      className="rounded border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-amber-200 hover:bg-amber-500/30"
                    >
                      Dispatch Order
                    </button>
                  )}
                </div>
              )}

              {followCameraMode === 'rainwater-flow' && (
                <button
                  type="button"
                  onClick={() => {
                    followTargets.rainwaterReplayNonce += 1;
                  }}
                  className="flex items-center gap-1 rounded border border-sky-400/50 bg-sky-500/20 px-2 py-1 font-mono text-[10px] font-semibold text-sky-200 transition hover:bg-sky-500/30"
                >
                  <RotateCcw className="h-3 w-3" />
                  Replay Gutter-to-Tank Journey
                </button>
              )}
            </div>
          </GlassPanel>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
