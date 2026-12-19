import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { SimulationEngine } from '../../simulation/SimulationEngine';
import { CameraRig } from './CameraRig';
import { EnvironmentDirector } from './environment/EnvironmentDirector';
import { SurroundingCity } from './environment/SurroundingCity';
import { StadiumStructure } from './environment/StadiumStructure';
import { StadiumRoof } from './environment/StadiumRoof';
import { CanopyWaterSystem } from './systems/CanopyWaterSystem';
import { UndergroundRobotSystem } from './systems/UndergroundRobotSystem';
import { DroneNetworkSystem } from './systems/DroneNetworkSystem';
import { PiezoFloorSystem } from './systems/PiezoFloorSystem';
import { IoTConnectivityLayer } from './systems/IoTConnectivityLayer';
import { SensorMarkersLayer } from './shared/SensorMarkersLayer';
import { ErrorBoundary } from '../ui/common/ErrorBoundary';
import { checkWebGLSupport } from '../../utils/logger';

/**
 * Full-bleed interactive 3D viewport hosting the Aetheria Arena Digital Twin.
 * Protected by an ErrorBoundary and WebGL capability fallback for expo reliability.
 */
export function StadiumCanvas() {
  const webglSupported = useMemo(() => checkWebGLSupport(), []);

  if (!webglSupported) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#030712] p-6 text-center text-slate-200">
        <div className="max-w-md rounded-xl border border-cyan-500/30 bg-slate-950/90 p-5">
          <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-cyan-300">
            WebGL 3D Hardware Acceleration Unavailable
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Enable WebGL / hardware acceleration in your browser to view the
            interactive 3D stadium viewport. Telemetry and system panels remain
            accessible.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary
      scope="StadiumCanvas"
      fallbackTitle="3D Digital Twin Viewport Interrupted"
      fallbackMessage="WebGL context encountered an unexpected interruption. Click below to restore the 3D stadium scene."
    >
      <div className="relative h-full w-full bg-[#030712]">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [64, 44, 68], fov: 44, near: 0.5, far: 500 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
        >
          <Suspense fallback={null}>
            <SimulationEngine />
            <CameraRig />
            <EnvironmentDirector />

            {/* Base Environment */}
            <SurroundingCity />
            <StadiumStructure />
            <StadiumRoof />

            {/* Four Smart-Stadium Subsystems + IoT Data Mesh */}
            <CanopyWaterSystem />
            <UndergroundRobotSystem />
            <DroneNetworkSystem />
            <PiezoFloorSystem />
            <IoTConnectivityLayer />
            <SensorMarkersLayer />
          </Suspense>
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
