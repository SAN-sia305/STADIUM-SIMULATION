import * as THREE from 'three';

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Generates points along an ellipse in the XZ plane.
 */
export function getEllipsePoint(
  radiusX: number,
  radiusZ: number,
  angleRad: number,
  y = 0
): [number, number, number] {
  return [Math.cos(angleRad) * radiusX, y, Math.sin(angleRad) * radiusZ];
}

/**
 * Creates a smooth CatmullRomCurve3 along an elliptical path for robots/drones/conduits.
 */
export function createEllipticalCurve(
  radiusX: number,
  radiusZ: number,
  y: number,
  segments = 32,
  waveY = 0
): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const dy = waveY !== 0 ? Math.sin(theta * 4) * waveY : 0;
    points.push(
      new THREE.Vector3(
        Math.cos(theta) * radiusX,
        y + dy,
        Math.sin(theta) * radiusZ
      )
    );
  }
  return new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5);
}

export function formatSimClock(totalSeconds: number): string {
  const baseMinutes = 18 * 60 + Math.floor(totalSeconds);
  const hrs = Math.floor(baseMinutes / 60) % 24;
  const mins = baseMinutes % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}
