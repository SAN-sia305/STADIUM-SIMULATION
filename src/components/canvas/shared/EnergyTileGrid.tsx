import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EnergyTileGridProps {
  center: [number, number, number];
  rows: number;
  cols: number;
  tileSize?: number;
  gap?: number;
  crowdDensityPct: number;
  pulseEnabled: boolean;
  highlighted?: boolean;
  goalCelebration?: boolean;
}

/**
 * Reusable piezoelectric flooring matrix using InstancedMesh with
 * footstep kinetic wave propagation and synchronized Goal Celebration surges.
 */
export function EnergyTileGrid({
  center,
  rows,
  cols,
  tileSize = 1.65,
  gap = 0.2,
  crowdDensityPct,
  pulseEnabled,
  highlighted = false,
  goalCelebration = false,
}: EnergyTileGridProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = rows * cols;

  const { dummy, basePositions, baseColor, activeColor, goalColor, tempColor } =
    useMemo(
      () => ({
        dummy: new THREE.Object3D(),
        basePositions: Array.from({ length: count }, (_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const x = (c - (cols - 1) / 2) * (tileSize + gap);
          const z = (r - (rows - 1) / 2) * (tileSize + gap);
          const dist = Math.hypot(x, z);
          return { x, z, phase: (r * 0.65 + c * 0.45) * 0.9, dist };
        }),
        baseColor: new THREE.Color('#064e3b'),
        activeColor: new THREE.Color('#34d399'),
        goalColor: new THREE.Color('#fbbf24'),
        tempColor: new THREE.Color(),
      }),
      [count, cols, rows, tileSize, gap]
    );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const speed = goalCelebration
      ? 7.5
      : 1.2 + (crowdDensityPct / 100) * 3.0;
    const intensity = goalCelebration
      ? 1.4
      : (crowdDensityPct / 100) * (highlighted ? 1.25 : 0.95);

    for (let i = 0; i < count; i++) {
      const { x, z, phase, dist } = basePositions[i];
      const wave = goalCelebration
        ? Math.max(0, Math.sin(t * speed - dist * 0.55))
        : pulseEnabled
          ? Math.max(0, Math.sin(t * speed - phase))
          : 0.25;
      const lift = wave * (goalCelebration ? 0.22 : 0.08 * (crowdDensityPct / 100));

      dummy.position.set(x, lift, z);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      const targetHue = goalCelebration ? goalColor : activeColor;
      tempColor.copy(baseColor).lerp(targetHue, Math.min(1, wave * intensity));
      meshRef.current.setColorAt(i, tempColor);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group position={center}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[tileSize, 0.12, tileSize]} />
        <meshStandardMaterial
          roughness={0.25}
          metalness={0.7}
          emissive={goalCelebration ? '#f59e0b' : '#10b981'}
          emissiveIntensity={goalCelebration ? 0.95 : highlighted ? 0.55 : 0.28}
        />
      </instancedMesh>
    </group>
  );
}
