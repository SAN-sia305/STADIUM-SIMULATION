import * as THREE from 'three';
import type { RobotPhase } from '../../types/stadium';

export interface RobotLiveTransform {
  pos: THREE.Vector3;
  forward: THREE.Vector3;
  phase: RobotPhase;
  lift: number;
  lid: number;
}

/**
 * Mutable 60 FPS tracking registry updated inside R3F `useFrame` loops.
 * Decouples smooth camera follow and dynamic sensor anchor positions from
 * React/Zustand re-renders.
 */
export const followTargets = {
  securityPatrolPos: new THREE.Vector3(46, 27.5, 0),
  securityPatrolForward: new THREE.Vector3(0, 0, -1),
  interceptorPos: new THREE.Vector3(46, 27.5, 0),
  roguePos: new THREE.Vector3(76, 35, -52),
  thermalDronePos: new THREE.Vector3(20, 13.2, 0),
  robots: new Map<string, RobotLiveTransform>(),
  rainwaterReplayNonce: 0,
};
