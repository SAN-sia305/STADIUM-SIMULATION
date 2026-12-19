import { lazy, Suspense, useEffect } from 'react';
import { TopStatusBar } from './TopStatusBar';
import { SystemNavigation } from './SystemNavigation';
import { SystemInfoPanel } from './SystemInfoPanel';
import { GuidedTourBanner } from './GuidedTourBanner';
import { FollowCameraBanner } from './FollowCameraBanner';
import { SensorInspectorCard } from './SensorInspectorCard';
import { IntroOverlay } from './IntroOverlay';
import { useStadiumStore } from '../../state/useStadiumStore';
import { CAMERA_PRESETS, SYSTEM_LIST } from '../../utils/constants';

const OverviewDashboard = lazy(() =>
  import('./OverviewDashboard').then((m) => ({
    default: m.OverviewDashboard,
  }))
);

/**
 * Spatial Digital Twin HUD Overlay:
 * - Keyboard navigation (1-5 systems, D/S/N lighting, F presentation, Space play/pause, X cutaway, R reset)
 * - Clean presentation mode hiding side inspector for large-screen expo viewing
 */
export function HudOverlay() {
  const activeCameraPreset = useStadiumStore((s) => s.activeCameraPreset);
  const followCameraMode = useStadiumStore((s) => s.followCameraMode);
  const guidedTourActive = useStadiumStore((s) => s.guidedTourActive);
  const presentationMode = useStadiumStore((s) => s.presentationMode);
  const showOverviewModal = useStadiumStore((s) => s.showOverviewModal);
  const preset = CAMERA_PRESETS[activeCameraPreset];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      const store = useStadiumStore.getState();
      const key = e.key.toLowerCase();

      if (key >= '1' && key <= '5') {
        const sys = SYSTEM_LIST[Number(key) - 1];
        if (sys) store.setActiveSystem(sys.id, true);
      } else if (key === 'd') {
        store.setEnvironmentMode('day');
      } else if (key === 's') {
        store.setEnvironmentMode('sunset');
      } else if (key === 'n') {
        store.setEnvironmentMode('night');
      } else if (key === ' ') {
        e.preventDefault();
        store.toggleSimulation();
      } else if (key === 'x') {
        store.toggleCutawayConcourse();
      } else if (key === 'r') {
        store.triggerCameraReset();
      } else if (e.key === 'Escape') {
        if (store.followCameraMode !== 'none') {
          store.exitFollowCamera();
        } else if (store.selectedSensorId) {
          store.setSelectedSensorId(null);
        }
      } else if (key === 'f') {
        const nextPres = !store.presentationMode;
        store.togglePresentationMode();
        if (nextPres && !document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else if (!nextPres && document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Top Bar */}
      <TopStatusBar />

      {/* Middle Zone: Left Guided Tour / Cam Telemetry + Right Inspector */}
      <div className="flex min-h-0 flex-1 items-start justify-between overflow-hidden">
        <div className="pointer-events-none flex max-h-full flex-col items-start overflow-y-auto pb-2">
          {followCameraMode !== 'none' ? (
            <FollowCameraBanner />
          ) : guidedTourActive ? (
            <GuidedTourBanner />
          ) : (
            !presentationMode && (
              <div className="pl-4 pt-2">
                <div className="hidden rounded-lg border border-slate-800/70 bg-slate-950/60 px-3 py-1.5 backdrop-blur-md lg:block">
                  <div className="font-mono text-[9px] uppercase tracking-widest text-cyan-400">
                    CAM // {preset.shortLabel}
                  </div>
                  <div className="max-w-[235px] text-[10px] leading-snug text-slate-400">
                    Drag to orbit • Scroll to zoom • Keys 1-5, D/S/N, F
                  </div>
                </div>
              </div>
            )
          )}

          {!presentationMode && <SensorInspectorCard />}
        </div>

        {!presentationMode && <SystemInfoPanel />}
      </div>

      {/* Bottom Dock */}
      <SystemNavigation />

      {/* Lazy-Loaded Global Overview Modal */}
      {showOverviewModal && (
        <Suspense fallback={null}>
          <OverviewDashboard />
        </Suspense>
      )}

      {/* Introductory Expo Welcome Overlay */}
      <IntroOverlay />
    </div>
  );
}
