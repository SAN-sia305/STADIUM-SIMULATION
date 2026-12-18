import { Bot, CloudRain, Compass, Plane, Sparkles, X, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStadiumStore } from '../../state/useStadiumStore';
import { GlassPanel } from './common/GlassPanel';

/**
 * Polished Introductory Expo Welcome Overlay:
 * Introduces Aetheria Arena's four emerging smart-stadium systems and lets
 * visitors launch the Guided Expo Tour or jump directly into free exploration.
 */
export function IntroOverlay() {
  const show = useStadiumStore((s) => s.showIntroOverlay);
  const dismiss = useStadiumStore((s) => s.dismissIntroOverlay);
  const startTour = useStadiumStore((s) => s.startGuidedTour);
  const setActiveSystem = useStadiumStore((s) => s.setActiveSystem);

  const highlights = [
    {
      id: 'canopy-water' as const,
      icon: CloudRain,
      color: '#38bdf8',
      title: 'SYS-01 // Rain & Canopy',
      desc: 'AI rain sensors, adaptive roof sails & UV cistern loop',
    },
    {
      id: 'underground-robots' as const,
      icon: Bot,
      color: '#f59e0b',
      title: 'SYS-02 // Sub-Grid Bots',
      desc: 'Underground food rovers, elevators & seat delivery',
    },
    {
      id: 'drone-network' as const,
      icon: Plane,
      color: '#a855f7',
      title: 'SYS-03 // AI Drone Swarm',
      desc: 'Thermal hotspot misting & geofenced UAV interception',
    },
    {
      id: 'piezo-flooring' as const,
      icon: Zap,
      color: '#10b981',
      title: 'SYS-04 // Piezo Flooring',
      desc: 'Footstep energy tiles, battery vault & goal surges',
    },
  ];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={dismiss}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 8 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <GlassPanel className="overflow-hidden p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-300">
                    <Sparkles className="h-3 w-3" />
                    LIVE TECHNOLOGY EXPO SHOWCASE
                  </div>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold tracking-wide text-white sm:text-xl">
                    Welcome to Aetheria Arena Digital Twin
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Explore an event-driven 3D smart stadium where AI decision
                    engines, IoT sensor meshes, autonomous robotics, and kinetic
                    energy harvesting operate as one connected ecosystem.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close welcome guide"
                  onClick={dismiss}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-1.5 text-slate-400 transition hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 4 Systems Quick Jump Grid */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        dismiss();
                        setActiveSystem(item.id, true);
                      }}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/65 p-3 text-left transition hover:border-slate-600 hover:bg-slate-900"
                    >
                      <div
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-950"
                        style={{ color: item.color }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div
                          className="font-mono text-[10px] font-bold"
                          style={{ color: item.color }}
                        >
                          {item.title}
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-slate-300">
                          {item.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* CTAs */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                <div className="font-mono text-[10px] text-slate-400">
                  Drag to orbit • Scroll to zoom • Click any 3D pin to inspect
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={dismiss}
                    className="rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-2 font-mono text-xs font-medium text-slate-200 transition hover:border-slate-500"
                  >
                    Explore Freely
                  </button>
                  <button
                    type="button"
                    onClick={startTour}
                    className="flex items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 font-mono text-xs font-semibold text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.28)] transition hover:bg-cyan-500/30"
                  >
                    <Compass className="h-4 w-4" />
                    Start Guided Expo Tour
                  </button>
                </div>
              </div>
            </GlassPanel>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
