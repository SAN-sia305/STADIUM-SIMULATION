import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStadiumStore } from '../../state/useStadiumStore';
import { GUIDED_TOUR_STEPS, SYSTEM_COLORS } from '../../utils/constants';
import { GlassPanel } from './common/GlassPanel';

/**
 * Guided Expo Demonstration Bar:
 * Walks visitors automatically (or manually step-by-step) through all 4 smart systems
 * with synchronized camera views, live 3D event triggers, and concise narration.
 */
export function GuidedTourBanner() {
  const active = useStadiumStore((s) => s.guidedTourActive);
  const step = useStadiumStore((s) => s.guidedTourStep);
  const setStep = useStadiumStore((s) => s.setGuidedTourStep);
  const stopTour = useStadiumStore((s) => s.stopGuidedTour);

  const [autoAdvance, setAutoAdvance] = useState(true);

  useEffect(() => {
    if (!active || !autoAdvance) return;
    const timer = window.setInterval(() => {
      const next = (step + 1) % GUIDED_TOUR_STEPS.length;
      setStep(next);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [active, autoAdvance, step, setStep]);

  const current = GUIDED_TOUR_STEPS[step] ?? GUIDED_TOUR_STEPS[0];
  const accent = SYSTEM_COLORS[current.systemId];

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="pointer-events-auto ml-4 mt-2 max-w-md"
        >
          <GlassPanel accentColor={accent} className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="h-3.5 w-3.5" style={{ color: accent }} />
                <span
                  className="font-mono text-[10px] font-bold tracking-wider"
                  style={{ color: accent }}
                >
                  GUIDED EXPO TOUR • {step + 1}/{GUIDED_TOUR_STEPS.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAutoAdvance(!autoAdvance)}
                  className="rounded border border-slate-800 bg-slate-900/70 p-1 text-slate-300 hover:text-white"
                  title={autoAdvance ? 'Pause Auto-Advance' : 'Resume Auto-Advance'}
                >
                  {autoAdvance ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Exit guided tour"
                  onClick={stopTour}
                  className="rounded border border-slate-800 bg-slate-900/70 p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="mt-1.5 text-xs font-semibold text-white">
              {current.title}
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
              {current.narration}
            </p>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
              <span
                className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[9px] font-semibold"
                style={{ color: accent }}
              >
                {current.highlightActionLabel}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setStep(
                      (step - 1 + GUIDED_TOUR_STEPS.length) %
                        GUIDED_TOUR_STEPS.length
                    )
                  }
                  className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-slate-300 hover:text-white"
                  aria-label="Previous tour step"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStep((step + 1) % GUIDED_TOUR_STEPS.length)
                  }
                  className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-slate-300 hover:text-white"
                  aria-label="Next tour step"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </GlassPanel>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
