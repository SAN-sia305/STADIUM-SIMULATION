import {
  Activity,
  CloudLightning,
  Compass,
  Eye,
  Flame,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Moon,
  Network,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sun,
  Sunset,
} from 'lucide-react';
import { useStadiumStore } from '../../state/useStadiumStore';
import { SYSTEM_COLORS } from '../../utils/constants';
import { formatSimClock } from '../../utils/math';
import { GlassPanel } from './common/GlassPanel';

/**
 * Floating top command bar:
 * - Expo identity, data source badge (SIMULATED IoT), & live digital twin clock
 * - Dynamic Day / Sunset / Night / Auto environment mode switcher
 * - Global Simulation, IoT Mesh, Storm, Goal, Reset, Tour, Presentation & Overview controls
 */
export function TopStatusBar() {
  const simRunning = useStadiumStore((s) => s.simulationRunning);
  const simSpeed = useStadiumStore((s) => s.simulationSpeed);
  const simTimeSeconds = useStadiumStore((s) => s.simTimeSeconds);
  const dataSourceMode = useStadiumStore((s) => s.dataSourceMode);
  const envMode = useStadiumStore((s) => s.environmentMode);
  const autoEnvCycle = useStadiumStore((s) => s.autoEnvCycle);
  const showLabels3D = useStadiumStore((s) => s.showLabels3D);
  const sensorLabelMode = useStadiumStore((s) => s.sensorLabelMode);
  const setSensorLabelMode = useStadiumStore((s) => s.setSensorLabelMode);
  const showIoTMesh = useStadiumStore((s) => s.showIoTMesh);
  const showCutaway = useStadiumStore((s) => s.showCutawayConcourse);
  const rainIntensity = useStadiumStore((s) => s.canopyWater.rainIntensity);
  const goalActive = useStadiumStore(
    (s) => s.piezoFlooring.goalCelebrationActive
  );
  const guidedTourActive = useStadiumStore((s) => s.guidedTourActive);
  const presentationMode = useStadiumStore((s) => s.presentationMode);
  const showOverviewModal = useStadiumStore((s) => s.showOverviewModal);

  const toggleSimulation = useStadiumStore((s) => s.toggleSimulation);
  const setSimulationSpeed = useStadiumStore((s) => s.setSimulationSpeed);
  const setEnvironmentMode = useStadiumStore((s) => s.setEnvironmentMode);
  const toggleAutoEnvCycle = useStadiumStore((s) => s.toggleAutoEnvCycle);
  const toggleLabels3D = useStadiumStore((s) => s.toggleLabels3D);
  const toggleIoTMesh = useStadiumStore((s) => s.toggleIoTMesh);
  const toggleCutawayConcourse = useStadiumStore(
    (s) => s.toggleCutawayConcourse
  );
  const triggerWeatherStressTest = useStadiumStore(
    (s) => s.triggerWeatherStressTest
  );
  const triggerGoalCelebration = useStadiumStore(
    (s) => s.triggerGoalCelebration
  );
  const triggerCameraReset = useStadiumStore((s) => s.triggerCameraReset);
  const resetSimulation = useStadiumStore((s) => s.resetSimulation);
  const startGuidedTour = useStadiumStore((s) => s.startGuidedTour);
  const stopGuidedTour = useStadiumStore((s) => s.stopGuidedTour);
  const openIntroOverlay = useStadiumStore((s) => s.openIntroOverlay);
  const togglePresentationMode = useStadiumStore(
    (s) => s.togglePresentationMode
  );
  const setShowOverviewModal = useStadiumStore((s) => s.setShowOverviewModal);

  const canopyStatus = useStadiumStore((s) => s.canopyWater.status);
  const robotStatus = useStadiumStore((s) => s.undergroundRobots.status);
  const droneStatus = useStadiumStore((s) => s.droneNetwork.status);
  const piezoStatus = useStadiumStore((s) => s.piezoFlooring.status);

  const stormActive = rainIntensity > 65;

  const handleFullscreenToggle = () => {
    const nextPres = !presentationMode;
    togglePresentationMode();
    if (typeof document !== 'undefined') {
      if (nextPres && !document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (!nextPres && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    }
  };

  if (presentationMode) {
    return (
      <header className="pointer-events-none flex items-center justify-between px-4 pt-3">
        <GlassPanel className="pointer-events-auto flex items-center gap-2.5 px-3 py-1.5">
          <Activity className="h-4 w-4 text-cyan-400" />
          <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-widest text-white">
            AETHERIA ARENA
          </span>
          <span className="font-mono text-[10px] text-cyan-300">
            PRESENTATION • {envMode.toUpperCase()}
          </span>
        </GlassPanel>
        <GlassPanel className="pointer-events-auto flex items-center gap-1.5 px-2 py-1">
          <button
            type="button"
            onClick={handleFullscreenToggle}
            className="flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Presentation (F)
          </button>
        </GlassPanel>
      </header>
    );
  }

  return (
    <header className="pointer-events-none flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-4">
      {/* Brand & Live Twin Sync */}
      <GlassPanel className="pointer-events-auto flex items-center gap-3 px-3 py-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/15 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.25)]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.18em] text-white sm:text-sm">
                AETHERIA ARENA
              </h1>
              <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-300">
                {dataSourceMode} IoT
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
              <span>SYNC {formatSimClock(simTimeSeconds)}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                {[
                  { id: 'S1', color: SYSTEM_COLORS['canopy-water'], st: canopyStatus },
                  { id: 'S2', color: SYSTEM_COLORS['underground-robots'], st: robotStatus },
                  { id: 'S3', color: SYSTEM_COLORS['drone-network'], st: droneStatus },
                  { id: 'S4', color: SYSTEM_COLORS['piezo-flooring'], st: piezoStatus },
                ].map((dot) => (
                  <span
                    key={dot.id}
                    title={`${dot.id}: ${dot.st}`}
                    className={`h-1.5 w-1.5 rounded-full ${
                      dot.st === 'alert' ? 'animate-ping' : ''
                    }`}
                    style={{
                      backgroundColor: dot.st === 'alert' ? '#ef4444' : dot.color,
                      opacity: dot.st === 'standby' ? 0.45 : 1,
                    }}
                  />
                ))}
                <span className="ml-0.5 text-slate-300">4/4 LINKED</span>
              </span>
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* Simulation, Environment & Presentation Controls */}
      <GlassPanel className="pointer-events-auto flex flex-wrap items-center gap-1.5 px-2.5 py-1.5">
        {/* Environment Mode Switcher: Day / Sunset / Night / Auto */}
        <div
          className="flex items-center rounded-lg border border-slate-800 bg-slate-900/70 p-0.5 font-mono text-[10px]"
          role="group"
          aria-label="Environment lighting mode"
        >
          <button
            type="button"
            onClick={() => setEnvironmentMode('day')}
            title="Daylight Mode (Key: D)"
            className={`flex items-center gap-1 rounded-md px-2 py-1 transition ${
              envMode === 'day' && !autoEnvCycle
                ? 'bg-sky-500/25 text-sky-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sun className="h-3 w-3" />
            <span className="hidden xl:inline">Day</span>
          </button>
          <button
            type="button"
            onClick={() => setEnvironmentMode('sunset')}
            title="Sunset Mode (Key: S)"
            className={`flex items-center gap-1 rounded-md px-2 py-1 transition ${
              envMode === 'sunset' && !autoEnvCycle
                ? 'bg-orange-500/25 text-orange-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sunset className="h-3 w-3" />
            <span className="hidden xl:inline">Sunset</span>
          </button>
          <button
            type="button"
            onClick={() => setEnvironmentMode('night')}
            title="Night Floodlight Mode (Key: N)"
            className={`flex items-center gap-1 rounded-md px-2 py-1 transition ${
              envMode === 'night' && !autoEnvCycle
                ? 'bg-indigo-500/30 text-indigo-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Moon className="h-3 w-3" />
            <span className="hidden xl:inline">Night</span>
          </button>
          <button
            type="button"
            onClick={toggleAutoEnvCycle}
            title="Auto Day-Sunset-Night Cycle"
            className={`rounded-md px-1.5 py-1 transition ${
              autoEnvCycle
                ? 'bg-cyan-500/25 text-cyan-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Auto
          </button>
        </div>

        <div className="mx-0.5 h-5 w-px bg-slate-800" />

        {/* Play/Pause & Speed */}
        <button
          type="button"
          onClick={toggleSimulation}
          className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/70 px-2 py-1.5 font-mono text-[11px] font-medium text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-300"
          title={simRunning ? 'Pause Simulation (Space)' : 'Resume Simulation (Space)'}
        >
          {simRunning ? (
            <Pause className="h-3.5 w-3.5 text-cyan-400" />
          ) : (
            <Play className="h-3.5 w-3.5 text-emerald-400" />
          )}
          <span className="hidden sm:inline">{simRunning ? 'LIVE' : 'PAUSED'}</span>
        </button>

        <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900/60 p-0.5 font-mono text-[10px]">
          {[0.5, 1, 2].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setSimulationSpeed(spd)}
              className={`rounded-md px-1.5 py-1 transition ${
                simSpeed === spd
                  ? 'bg-cyan-500/25 text-cyan-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>

        <div className="mx-0.5 h-5 w-px bg-slate-800" />

        <button
          type="button"
          onClick={toggleLabels3D}
          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[11px] transition ${
            showLabels3D
              ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
              : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle 3D Hotspot & Sensor Pins"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">Pins</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const next =
              sensorLabelMode === 'contextual'
                ? 'all'
                : sensorLabelMode === 'all'
                  ? 'off'
                  : 'contextual';
            setSensorLabelMode(next);
          }}
          className={`rounded-lg border px-2 py-1.5 font-mono text-[10px] transition ${
            sensorLabelMode !== 'off' && showLabels3D
              ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-200'
              : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
          title="Cycle 3D Sensor Label Mode (Smart Contextual / All / Off)"
        >
          Sensors:{' '}
          {!showLabels3D || sensorLabelMode === 'off'
            ? 'Off'
            : sensorLabelMode === 'all'
              ? 'All'
              : 'Smart'}
        </button>

        <button
          type="button"
          onClick={toggleIoTMesh}
          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[11px] transition ${
            showIoTMesh
              ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
              : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle 3D IoT Connectivity & AI Data Flows"
        >
          <Network className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">IoT Mesh</span>
        </button>

        <button
          type="button"
          onClick={toggleCutawayConcourse}
          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[11px] transition ${
            showCutaway
              ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
              : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Stadium Bowl X-Ray Cutaway (Key: X)"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">X-Ray</span>
        </button>

        <button
          type="button"
          onClick={triggerWeatherStressTest}
          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[11px] transition ${
            stormActive
              ? 'border-sky-400/70 bg-sky-500/25 text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.35)]'
              : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-sky-500/50 hover:text-sky-300'
          }`}
          title="Trigger Cross-System Rain & Canopy Stress Test"
        >
          <CloudLightning className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">
            {stormActive ? 'Clear Storm' : 'Storm'}
          </span>
        </button>

        <button
          type="button"
          onClick={triggerGoalCelebration}
          className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[11px] transition ${
            goalActive
              ? 'border-amber-400 bg-amber-500/25 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.45)]'
              : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-amber-500/50 hover:text-amber-300'
          }`}
          title="Trigger Goal Celebration Piezo Kinetic Surge"
        >
          <Flame className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Goal</span>
        </button>

        <button
          type="button"
          onClick={triggerCameraReset}
          className="rounded-lg border border-slate-800 bg-slate-900/60 p-1.5 text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-300"
          title="Reset Camera View (Key: R)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={resetSimulation}
          className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/60 px-2 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200"
          title="Reset Full Simulation Baseline"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">Reset</span>
        </button>

        <div className="mx-0.5 h-5 w-px bg-slate-800" />

        <button
          type="button"
          onClick={() => (guidedTourActive ? stopGuidedTour() : startGuidedTour())}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
            guidedTourActive
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
              : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300'
          }`}
          title="Launch Guided Expo Tour"
        >
          <Compass className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">
            {guidedTourActive ? 'Tour On' : 'Tour'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowOverviewModal(!showOverviewModal)}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
            showOverviewModal
              ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
              : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
          }`}
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Overview</span>
        </button>

        <button
          type="button"
          onClick={handleFullscreenToggle}
          className="rounded-lg border border-slate-800 bg-slate-900/60 p-1.5 text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-300"
          title="Full-Screen Presentation Mode (Key: F)"
          aria-label="Toggle Full-Screen Presentation Mode"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={openIntroOverlay}
          className="rounded-lg border border-slate-800 bg-slate-900/60 p-1.5 text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-300"
          title="Open Expo Welcome Guide"
          aria-label="Open Expo Welcome Guide"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </GlassPanel>
    </header>
  );
}
