import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SensorNodeProps {
  position: [number, number, number];
  color?: string;
  active?: boolean;
  pulseSpeed?: number;
  scale?: number;
}

/**
 * Reusable IoT sensor node with metallic housing, status LED, and expanding radar pulse ring.
 */
export function SensorNode({
  position,
  color = '#38bdf8',
  active = true,
  pulseSpeed = 1.6,
  scale = 1,
}: SensorNodeProps) {
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const ledRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = (clock.getElapsedTime() * pulseSpeed) % 1;
    if (pulseRingRef.current) {
      const s = 0.5 + t * 2.2;
      pulseRingRef.current.scale.set(s, s, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = active ? (1 - t) * 0.65 : 0.1;
    }
    if (ledRef.current) {
      ledRef.current.emissiveIntensity = active
        ? 1.2 + Math.sin(clock.getElapsedTime() * 4) * 0.6
        : 0.2;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Sensor Mast / Housing */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.16, 0.24, 0.5, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Glowing emitter dome */}
      <mesh position={[0, 0.56, 0]}>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial
          ref={ledRef}
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          roughness={0.15}
        />
      </mesh>
      {/* Expanding telemetry wave */}
      <mesh
        ref={pulseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.55, 0]}
      >
        <ringGeometry args={[0.35, 0.45, 20]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
