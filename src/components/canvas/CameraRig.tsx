import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useStadiumStore } from '../../state/useStadiumStore';
import { CAMERA_PRESETS } from '../../utils/constants';
import { followTargets } from './followCameraTargets';

/**
 * Interactive OrbitControls with smooth exponential camera transitions to presets,
 * custom sensor focus, and 60 FPS follow-camera perspectives for Drones, Robots, and Rainwater.
 * Yields immediately when the visitor manually drags or zooms in orbit mode.
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const activeCameraPreset = useStadiumStore((s) => s.activeCameraPreset);
  const cameraTransitionTrigger = useStadiumStore(
    (s) => s.cameraTransitionTrigger
  );
  const followCameraMode = useStadiumStore((s) => s.followCameraMode);
  const followedRobotId = useStadiumStore((s) => s.followedRobotId);
  const customCameraFocus = useStadiumStore((s) => s.customCameraFocus);
  const setFollowCameraPhase = useStadiumStore((s) => s.setFollowCameraPhase);

  const isTransitioning = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(64, 44, 68));
  const desiredTarget = useRef(new THREE.Vector3(0, 4, 0));

  // Rainwater follow journey clock (0..1.25; 1.0..1.25 holds at tank fill close-up before looping)
  const rainProgressRef = useRef(0);
  const lastRainNonceRef = useRef(followTargets.rainwaterReplayNonce);
  const lastPhaseRef = useRef('');

  // Smoothly follow rainwater path from roof gutter -> downspout -> UV filtration -> Cistern A
  const rainCurves = useMemo(() => {
    const camCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.5, 22.0, -25.5),
      new THREE.Vector3(-13.8, 20.8, -28.0),
      new THREE.Vector3(-21.2, 16.5, -27.2),
      new THREE.Vector3(-20.8, 6.2, -28.5),
      new THREE.Vector3(-15.5, 3.0, -31.8),
      new THREE.Vector3(-22.0, 3.1, -31.0),
      new THREE.Vector3(-29.8, 4.9, -30.5),
      new THREE.Vector3(-31.2, 4.8, -30.2),
    ]);

    const lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-15.5, 19.0, -30.6),
      new THREE.Vector3(-16.9, 17.5, -30.7),
      new THREE.Vector3(-16.9, 10.5, -30.7),
      new THREE.Vector3(-16.2, 2.2, -31.8),
      new THREE.Vector3(-16.0, 1.5, -35.8),
      new THREE.Vector3(-22.0, 1.6, -36.0),
      new THREE.Vector3(-34.2, 3.2, -36.0),
      new THREE.Vector3(-36.0, 2.7, -36.0),
    ]);

    return { camCurve, lookCurve };
  }, []);

  // Pre-allocated scratch vectors for zero-GC 60 FPS follow math
  const scratch = useMemo(
    () => ({
      up: new THREE.Vector3(0, 1, 0),
      pos: new THREE.Vector3(),
      fwd: new THREE.Vector3(),
      outward: new THREE.Vector3(),
      side: new THREE.Vector3(),
      toRogue: new THREE.Vector3(),
      mid: new THREE.Vector3(),
    }),
    []
  );

  useEffect(() => {
    if (followCameraMode !== 'none') return;
    const preset = CAMERA_PRESETS[activeCameraPreset];
    if (!preset) return;
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    isTransitioning.current = true;
  }, [activeCameraPreset, cameraTransitionTrigger, followCameraMode]);

  useEffect(() => {
    if (!customCameraFocus || followCameraMode !== 'none') return;
    desiredPos.current.set(...customCameraFocus.position);
    desiredTarget.current.set(...customCameraFocus.target);
    isTransitioning.current = true;
  }, [customCameraFocus, followCameraMode]);

  useEffect(() => {
    if (followCameraMode === 'rainwater-flow') {
      rainProgressRef.current = 0;
      lastRainNonceRef.current = followTargets.rainwaterReplayNonce;
    }
    lastPhaseRef.current = '';
  }, [followCameraMode]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    const dt = Math.min(delta, 0.1);

    // ============================================================
    // ACTIVE FOLLOW CAMERA MODES
    // ============================================================
    if (followCameraMode !== 'none') {
      const store = useStadiumStore.getState();
      let nextPhase = '';

      if (followCameraMode === 'drone-security') {
        const rogue = store.droneNetwork.rogueIntrusion;
        if (rogue.active) {
          const interPos = followTargets.interceptorPos;
          const roguePos = followTargets.roguePos;

          scratch.toRogue.copy(roguePos).sub(interPos);
          if (scratch.toRogue.lengthSq() < 0.01) {
            scratch.toRogue.set(1, 0, -1);
          }
          scratch.toRogue.normalize();
          scratch.side
            .crossVectors(scratch.toRogue, scratch.up)
            .normalize();

          const isClosePhase =
            rogue.phase === 'BREACH' || rogue.phase === 'INTERCEPTING';
          const backDist = isClosePhase ? 4.4 : 6.2;
          const sideDist = isClosePhase ? 2.8 : 3.2;
          const upDist = isClosePhase ? 1.55 : 2.1;

          desiredPos.current
            .copy(interPos)
            .addScaledVector(scratch.toRogue, -backDist)
            .addScaledVector(scratch.side, sideDist)
            .addScaledVector(scratch.up, upDist);

          scratch.mid.copy(interPos).lerp(roguePos, 0.52);
          desiredTarget.current.copy(scratch.mid);

          nextPhase =
            rogue.phase === 'APPROACHING'
              ? 'SCRAMBLE // APPROACHING ROGUE UAV'
              : rogue.phase === 'BREACH'
                ? 'CLOSE-UP // RF CONTAINMENT LOCK'
                : 'ESCORT // INTERCEPTING THREAT';
        } else {
          const patrolPos = followTargets.securityPatrolPos;
          const patrolFwd = followTargets.securityPatrolForward;
          scratch.outward
            .set(patrolPos.x, 0, patrolPos.z)
            .normalize();

          desiredPos.current
            .copy(patrolPos)
            .addScaledVector(patrolFwd, -5.8)
            .addScaledVector(scratch.outward, 2.6)
            .addScaledVector(scratch.up, 2.1);

          desiredTarget.current
            .copy(patrolPos)
            .addScaledVector(patrolFwd, 3.8)
            .addScaledVector(scratch.up, -0.5);

          nextPhase = 'AUTONOMOUS PERIMETER PATROL';
        }
      } else if (followCameraMode === 'robot-delivery') {
        const robots = store.undergroundRobots.robots;
        const chosenBot =
          (followedRobotId &&
            robots.find((r) => r.id === followedRobotId)) ||
          robots.find(
            (r) => r.phase !== 'IDLE_DOCK' && r.phase !== 'CHARGING'
          ) ||
          robots[0];

        const botLive = chosenBot
          ? followTargets.robots.get(chosenBot.id)
          : undefined;

        if (botLive) {
          scratch.pos.copy(botLive.pos);
          scratch.fwd.copy(botLive.forward);
          scratch.outward
            .set(scratch.pos.x, 0, scratch.pos.z)
            .normalize();

          if (botLive.phase === 'COMPARTMENT_OPEN') {
            desiredPos.current
              .copy(scratch.pos)
              .addScaledVector(scratch.outward, 2.4)
              .addScaledVector(scratch.fwd, 1.2)
              .addScaledVector(scratch.up, 1.45);
            desiredTarget.current
              .copy(scratch.pos)
              .addScaledVector(scratch.up, 0.65);
            nextPhase = `${chosenBot.id} // CLOSE-UP COMPARTMENT DELIVERY`;
          } else if (
            botLive.phase === 'ELEVATOR_ASCENT' ||
            botLive.phase === 'ELEVATOR_DESCENT'
          ) {
            desiredPos.current
              .copy(scratch.pos)
              .addScaledVector(scratch.outward, 5.2)
              .addScaledVector(scratch.fwd, 2.0)
              .addScaledVector(scratch.up, 1.65);
            desiredTarget.current
              .copy(scratch.pos)
              .addScaledVector(scratch.up, 0.45);
            nextPhase =
              botLive.phase === 'ELEVATOR_ASCENT'
                ? `${chosenBot.id} // VERTICAL LIFT TO ${chosenBot.targetSectionName}`
                : `${chosenBot.id} // LIFT RETURN TO SUB-GRID`;
          } else {
            desiredPos.current
              .copy(scratch.pos)
              .addScaledVector(scratch.fwd, -4.1)
              .addScaledVector(scratch.outward, 0.9)
              .addScaledVector(scratch.up, 1.5);
            desiredTarget.current
              .copy(scratch.pos)
              .addScaledVector(scratch.fwd, 2.8)
              .addScaledVector(scratch.up, 0.45);
            nextPhase =
              botLive.phase === 'TUNNEL_TRANSIT'
                ? `${chosenBot.id} // TUNNEL TRANSIT → ${chosenBot.targetSectionName}`
                : botLive.phase === 'CHARGING'
                  ? `${chosenBot.id} // INDUCTIVE CHARGING DOCK`
                  : `${chosenBot.id} // SUB-GRID STANDBY`;
          }
        }
      } else if (followCameraMode === 'rainwater-flow') {
        if (lastRainNonceRef.current !== followTargets.rainwaterReplayNonce) {
          rainProgressRef.current = 0;
          lastRainNonceRef.current = followTargets.rainwaterReplayNonce;
        }
        if (store.simulationRunning) {
          rainProgressRef.current =
            (rainProgressRef.current + dt * 0.055 * store.simulationSpeed) %
            1.28;
        }
        const u = Math.min(1, rainProgressRef.current);
        rainCurves.camCurve.getPointAt(u, desiredPos.current);
        rainCurves.lookCurve.getPointAt(u, desiredTarget.current);

        // Subtle close-up sway while watching Cistern A water level rise
        if (rainProgressRef.current > 1.0) {
          const dwell = rainProgressRef.current - 1.0;
          desiredPos.current.x += Math.sin(dwell * 4) * 0.6;
        }

        if (u < 0.25) {
          nextPhase = '1/4 ROOF GUTTER COLLECTION';
        } else if (u < 0.56) {
          nextPhase = '2/4 HYDRO-SIPHON DRAINAGE PIPE';
        } else if (u < 0.78) {
          nextPhase = '3/4 UV MULTI-STAGE FILTRATION';
        } else {
          nextPhase = '4/4 CLOSE-UP STORAGE TANK FILL';
        }
      }

      if (nextPhase && nextPhase !== lastPhaseRef.current) {
        lastPhaseRef.current = nextPhase;
        setFollowCameraPhase(nextPhase);
      }

      const followSmooth = 1 - Math.exp(-dt * 4.8);
      camera.position.lerp(desiredPos.current, followSmooth);
      controlsRef.current.target.lerp(desiredTarget.current, followSmooth);
      camera.lookAt(controlsRef.current.target);
      return;
    }

    // ============================================================
    // STANDARD PRESET / SENSOR FOCUS TRANSITIONS
    // ============================================================
    if (!isTransitioning.current) return;

    const smoothFactor = 1 - Math.exp(-dt * 4.2);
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

  const isFollowing = followCameraMode !== 'none';

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isFollowing}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.75}
      zoomSpeed={0.9}
      panSpeed={0.75}
      minDistance={isFollowing ? 1.2 : 18}
      maxDistance={145}
      maxPolarAngle={isFollowing ? Math.PI * 0.85 : Math.PI * 0.475}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
