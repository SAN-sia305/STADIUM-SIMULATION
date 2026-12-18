import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';
import type { SystemId } from '../../../types/stadium';

interface HolographicBeaconProps {
  id: string;
  position: [number, number, number];
  label: string;
  sublabel?: string;
  color?: string;
  systemId: SystemId;
  scale?: number;
}

/**
 * Reusable animated holographic POI marker & vertical light pillar.
 * Clicking focuses the corresponding smart-stadium subsystem.
 */
export function HolographicBeacon({
  id,
  position,
  label,
  sublabel,
  color = '#22d3ee',
  systemId,
  scale = 1,
}: HolographicBeaconProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const diamondRef = useRef<THREE.Mesh>(null);
  const [htmlReady, setHtmlReady] = useState(false);

  useEffect(() => {
    const idTimer = window.setTimeout(() => setHtmlReady(true), 60);
    return () => window.clearTimeout(idTimer);
  }, []);

  const showLabels3D = useStadiumStore((s) => s.showLabels3D);
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const hoveredEntityId = useStadiumStore((s) => s.hoveredEntityId);
  const setHoveredEntity = useStadiumStore((s) => s.setHoveredEntity);
  const setActiveSystem = useStadiumStore((s) => s.setActiveSystem);

  const isHighlighted =
    activeSystem === systemId || hoveredEntityId === id;
  const isLabelVisible =
    showLabels3D && (activeSystem === 'overview' || activeSystem === systemId);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.1;
      const pulse = 1 + Math.sin(t * 3) * 0.12;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (diamondRef.current) {
      diamondRef.current.rotation.y = t * 1.6;
      diamondRef.current.position.y = 1.8 + Math.sin(t * 2.5) * 0.25;
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setActiveSystem(systemId, true);
  };

  return (
    <group position={position} scale={scale}>
      {/* Base holographic ring */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.08, 0]}
      >
        <ringGeometry args={[0.9, 1.18, 24]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isHighlighted ? 0.9 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Vertical energy beam */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.04, 0.08, 2.2, 8]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isHighlighted ? 0.65 : 0.28}
        />
      </mesh>

      {/* Floating octahedron core */}
      <mesh
        ref={diamondRef}
        position={[0, 1.8, 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEntity(id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredEntity(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isHighlighted ? 2.2 : 1.1}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Deferred Html mount avoids React 19 + Drei portal root sync warning */}
      {htmlReady && (
        <Html position={[0, 2.7, 0]} center zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => setActiveSystem(systemId, true)}
            className={`flex items-center gap-2 rounded-full border bg-slate-950/85 px-2.5 py-1 text-left backdrop-blur-md transition-all duration-200 hover:scale-105 ${
              isLabelVisible
                ? 'pointer-events-auto opacity-100 scale-100'
                : 'pointer-events-none opacity-0 scale-90'
            }`}
            style={{
              borderColor: isHighlighted ? color : 'rgba(148,163,184,0.3)',
              boxShadow: isHighlighted ? `0 0 14px ${color}55` : 'none',
            }}
          >
            <span
              className="h-2 w-2 rounded-full animate-pulse"
              style={{ backgroundColor: color }}
            />
            <div className="leading-tight">
              <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-100 whitespace-nowrap">
                {label}
              </div>
              {sublabel && (
                <div className="font-mono text-[8px] text-slate-400 whitespace-nowrap">
                  {sublabel}
                </div>
              )}
            </div>
          </button>
        </Html>
      )}
    </group>
  );
}
