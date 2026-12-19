import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotUnit } from '../../../types/stadium';
import { lerp } from '../../../utils/math';
import { followTargets } from '../followCameraTargets';

interface AutonomousRobotProps {
  robot: RobotUnit;
  highlighted?: boolean;
}

/**
 * State-driven autonomous culinary delivery rover with 60 FPS visual damping:
 * - Smoothly interpolates toward 10 Hz Zustand coordinates
 * - Drives along sub-surface mag-guide ellipse (-2.2m)
 * - Rides vertical elevator carriage up to seat level (+6.2m)
 * - Hinges open insulated top compartment lid upon arrival
 */
export function AutonomousRobot({
  robot,
  highlighted = false,
}: AutonomousRobotProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);

  const smoothAngleRef = useRef(robot.tunnelAngle);
  const smoothLiftRef = useRef(robot.elevatorHeight);
  const smoothLidRef = useRef(robot.compartmentOpenPct);

  const liveTransform = useMemo(
    () => ({
      pos: new THREE.Vector3(Math.cos(robot.tunnelAngle) * 31.5, -2.2, Math.sin(robot.tunnelAngle) * 22.5),
      forward: new THREE.Vector3(0, 0, 1),
      phase: robot.phase,
      lift: robot.elevatorHeight,
      lid: robot.compartmentOpenPct,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [robot.id]
  );

  const rx = 31.5;
  const rz = 22.5;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const k = 1 - Math.exp(-dt * 14);

    // Shortest-angle wrap interpolation for smooth 60 FPS motion
    let diff = (robot.tunnelAngle - smoothAngleRef.current) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    smoothAngleRef.current =
      (smoothAngleRef.current + diff * k + Math.PI * 2) % (Math.PI * 2);

    smoothLiftRef.current = lerp(smoothLiftRef.current, robot.elevatorHeight, k);
    smoothLidRef.current = lerp(smoothLidRef.current, robot.compartmentOpenPct, k);

    if (groupRef.current) {
      const a = smoothAngleRef.current;
      const x = Math.cos(a) * rx;
      const z = Math.sin(a) * rz;
      const y = lerp(-2.2, 6.2, smoothLiftRef.current);

      groupRef.current.position.set(x, y, z);

      const nx = Math.cos(a + 0.05) * rx;
      const nz = Math.sin(a + 0.05) * rz;
      groupRef.current.lookAt(nx, y, nz);

      liveTransform.pos.set(x, y, z);
      liveTransform.forward.set(nx - x, 0, nz - z).normalize();
      liveTransform.phase = robot.phase;
      liveTransform.lift = smoothLiftRef.current;
      liveTransform.lid = smoothLidRef.current;
      followTargets.robots.set(robot.id, liveTransform);
    }

    if (lidRef.current) {
      lidRef.current.rotation.x = -(smoothLidRef.current / 100) * 1.45;
    }
  });

  const isLifting =
    robot.phase === 'ELEVATOR_ASCENT' ||
    robot.phase === 'COMPARTMENT_OPEN' ||
    robot.phase === 'ELEVATOR_DESCENT';

  const statusColor =
    robot.phase === 'COMPARTMENT_OPEN'
      ? '#10b981'
      : robot.phase === 'CHARGING'
        ? '#22d3ee'
        : isLifting
          ? '#fbbf24'
          : '#f59e0b';

  return (
    <group ref={groupRef}>
      {/* Elevator Carriage Platform (visible during lift) */}
      {isLifting && (
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[1.05, 1.05, 0.1, 16]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#fbbf24"
            emissiveIntensity={1.6}
            transparent
            opacity={0.8}
          />
        </mesh>
      )}

      {/* Chassis base */}
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[0.92, 0.26, 1.38]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Open-top food compartment bay */}
      <mesh position={[0, 0.56, -0.05]}>
        <boxGeometry args={[0.82, 0.34, 1.02]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Glowing warm meal payload visible when lid opens */}
      {robot.compartmentOpenPct > 8 && (
        <mesh position={[0, 0.78, -0.05]}>
          <boxGeometry args={[0.56, 0.2, 0.68]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={2.0}
          />
        </mesh>
      )}

      {/* Articulated Top Compartment Lid */}
      <group ref={lidRef} position={[0, 0.74, -0.54]}>
        <mesh position={[0, 0.06, 0.49]}>
          <boxGeometry args={[0.82, 0.12, 1.0]} />
          <meshStandardMaterial
            color="#334155"
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Glowing perimeter status strip */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.96, 0.08, 1.42]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={highlighted || isLifting ? 2.4 : 1.4}
        />
      </mesh>

      {/* Front LiDAR visor */}
      <mesh position={[0, 0.6, 0.52]}>
        <boxGeometry args={[0.56, 0.14, 0.12]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.8}
        />
      </mesh>

      {/* Four omni-wheels */}
      {(
        [
          [-0.48, 0.14, 0.45],
          [0.48, 0.14, 0.45],
          [-0.48, 0.14, -0.45],
          [0.48, 0.14, -0.45],
        ] as [number, number, number][]
      ).map((wPos, idx) => (
        <mesh key={idx} position={wPos} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.1, 10]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}
