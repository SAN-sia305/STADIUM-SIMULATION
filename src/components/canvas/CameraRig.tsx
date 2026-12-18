import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useStadiumStore } from '../../state/useStadiumStore';
import { CAMERA_PRESETS } from '../../utils/constants';

/**
 * Interactive OrbitControls with smooth exponential camera transitions to presets.
 * Yields immediately when the visitor manually drags or zooms.
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const activeCameraPreset = useStadiumStore((s) => s.activeCameraPreset);
  const cameraTransitionTrigger = useStadiumStore(
    (s) => s.cameraTransitionTrigger
  );

  const isTransitioning = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(64, 44, 68));
  const desiredTarget = useRef(new THREE.Vector3(0, 4, 0));

  useEffect(() => {
    const preset = CAMERA_PRESETS[activeCameraPreset];
    if (!preset) return;
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    isTransitioning.current = true;
  }, [activeCameraPreset, cameraTransitionTrigger]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;

    const smoothFactor = 1 - Math.exp(-Math.min(delta, 0.1) * 4.2);
    camera.position.lerp(desiredPos.current, smoothFactor);
    controlsRef.current.target.lerp(desiredTarget.current, smoothFactor);
    controlsRef.current.update();

    const posDist = camera.position.distanceTo(desiredPos.current);
    const targetDist = controlsRef.current.target.distanceTo(
      desiredTarget.current
    );

    if (posDist < 0.25 && targetDist < 0.2) {
      camera.position.copy(desiredPos.current);
      controlsRef.current.target.copy(desiredTarget.current);
      controlsRef.current.update();
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.75}
      zoomSpeed={0.9}
      panSpeed={0.75}
      minDistance={18}
      maxDistance={145}
      maxPolarAngle={Math.PI * 0.475}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
