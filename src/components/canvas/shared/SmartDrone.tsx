import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { followTargets } from '../followCameraTargets';

export type DroneRole = 'thermal' | 'security';

interface SmartDroneProps {
  role: DroneRole;
  orbitRadiusX: number;
  orbitRadiusZ: number;
  altitude: number;
  phaseOffset: number;
  orbitSpeed?: number;
  active?: boolean;
  paused?: boolean;
  altitudePenalty?: number;
  trackTarget?: 'security' | 'thermal';
}

/**
 * Reusable dual-purpose smart stadium drone.
 * - 'thermal' drones project a cyan-blue evaporative cooling mist cone.
 * - 'security' drones project a violet airspace RF telemetry scan cone.
 */
export function SmartDrone({
  role,
  orbitRadiusX,
  orbitRadiusZ,
  altitude,
  phaseOffset,
  orbitSpeed = 0.28,
  active = true,
  paused = false,
  altitudePenalty = 0,
  trackTarget,
}: SmartDroneProps) {
  const droneRef = useRef<THREE.Group>(null);
  const rotorRefs = useRef<(THREE.Mesh | null)[]>([]);
  const coneRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(phaseOffset);

  const primaryColor = role === 'thermal' ? '#38bdf8' : '#a855f7';
  const coneColor = role === 'thermal' ? '#0ea5e9' : '#9333ea';

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (!paused && active) {
      angleRef.current += Math.min(delta, 0.1) * orbitSpeed;
    }

    if (droneRef.current) {
      const a = angleRef.current;
      const targetX = Math.cos(a) * orbitRadiusX;
      const targetZ = Math.sin(a) * orbitRadiusZ;
      const hoverY =
        altitude +
        altitudePenalty +
        Math.sin(t * 2.4 + phaseOffset * 3) * 0.45;

      droneRef.current.position.set(targetX, hoverY, targetZ);

      // Face tangent direction along orbit
      const nextX = Math.cos(a + 0.05) * orbitRadiusX;
      const nextZ = Math.sin(a + 0.05) * orbitRadiusZ;
      droneRef.current.lookAt(nextX, hoverY, nextZ);

      if (trackTarget === 'security') {
        followTargets.securityPatrolPos.set(targetX, hoverY, targetZ);
        followTargets.securityPatrolForward
          .set(nextX - targetX, 0, nextZ - targetZ)
          .normalize();
      } else if (trackTarget === 'thermal') {
        followTargets.thermalDronePos.set(targetX, hoverY, targetZ);
      }
    }

    rotorRefs.current.forEach((rotor, idx) => {
      if (rotor) {
        rotor.rotation.y += (idx % 2 === 0 ? 1 : -1) * 0.45;
      }
    });

    if (coneRef.current) {
      const mat = coneRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = active ? 0.16 + Math.sin(t * 3 + phaseOffset) * 0.05 : 0.0;
    }
  });

  const armOffsets: [number, number, number][] = [
    [0.55, 0.08, 0.55],
    [-0.55, 0.08, 0.55],
    [0.55, 0.08, -0.55],
    [-0.55, 0.08, -0.55],
  ];

  return (
    <group ref={droneRef}>
      {/* Central fuselage */}
      <mesh>
        <cylinderGeometry args={[0.32, 0.24, 0.22, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Glowing core ring */}
      <mesh position={[0, 0.02, 0]}>
        <torusGeometry args={[0.33, 0.04, 8, 20]} />
        <meshStandardMaterial
          color={primaryColor}
          emissive={primaryColor}
          emissiveIntensity={active ? 2.2 : 0.4}
        />
      </mesh>

      {/* 4 Rotor arms + spinning ducted fans */}
      {armOffsets.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[-pos[0] * 0.45, -0.02, -pos[2] * 0.45]} rotation={[0, Math.atan2(pos[0], pos[2]), Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.72, 6]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.26, 0.03, 6, 16]} />
            <meshStandardMaterial
              color={primaryColor}
              emissive={primaryColor}
              emissiveIntensity={0.8}
            />
          </mesh>
          <mesh
            ref={(el) => {
              rotorRefs.current[i] = el;
            }}
          >
            <boxGeometry args={[0.42, 0.015, 0.05]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.75} />
          </mesh>
        </group>
      ))}

      {/* Downward Misting or Radar Scan Cone */}
      <mesh
        ref={coneRef}
        position={[0, role === 'thermal' ? -3.2 : -4.4, 0]}
        visible={active}
      >
        <coneGeometry
          args={[role === 'thermal' ? 2.1 : 3.1, role === 'thermal' ? 6.2 : 8.6, 16, 1, true]}
        />
        <meshBasicMaterial
          color={coneColor}
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
