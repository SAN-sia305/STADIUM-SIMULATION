import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';
import { STADIUM_SECTIONS } from '../../../utils/constants';
import { createEllipticalCurve } from '../../../utils/math';
import { AutonomousRobot } from '../shared/AutonomousRobot';
import { HolographicBeacon } from '../shared/HolographicBeacon';

/**
 * System 2: Underground Autonomous Food Delivery Robots
 * - Subterranean mag-guide tunnel ring + dispatch hubs + inductive charging pads
 * - 8 vertical seat-section glass elevator shafts lighting up on lift ascent
 * - State-driven autonomous rovers performing tunnel transit, lift ascent, and lid opening
 */
export function UndergroundRobotSystem() {
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const xrayTunnelMode = useStadiumStore(
    (s) => s.undergroundRobots.xrayTunnelMode
  );
  const robots = useStadiumStore((s) => s.undergroundRobots.robots);
  const ordersInTransit = useStadiumStore(
    (s) => s.undergroundRobots.ordersInTransit
  );

  const isFocused = activeSystem === 'underground-robots' || xrayTunnelMode;

  const mainLoopCurve = useMemo(
    () => createEllipticalCurve(31.5, 22.5, -2.2, 48),
    []
  );

  const innerLoopCurve = useMemo(
    () => createEllipticalCurve(24.5, 16.5, -2.2, 40),
    []
  );

  const mainTubeGeo = useMemo(
    () => new THREE.TubeGeometry(mainLoopCurve, 80, 0.24, 8, true),
    [mainLoopCurve]
  );

  const innerTubeGeo = useMemo(
    () => new THREE.TubeGeometry(innerLoopCurve, 64, 0.16, 8, true),
    [innerLoopCurve]
  );

  useEffect(() => {
    return () => {
      mainTubeGeo.dispose();
      innerTubeGeo.dispose();
    };
  }, [mainTubeGeo, innerTubeGeo]);

  const dispatchHubs: [number, number, number][] = [
    [34, -2.0, 24],
    [-34, -2.0, 24],
    [34, -2.0, -24],
    [-34, -2.0, -24],
  ];

  const chargingPads: [number, number, number][] = [
    [0, -2.35, 22.5],
    [0, -2.35, -22.5],
  ];

  return (
    <group>
      {/* Main Subterranean Mag-Guide Ring */}
      <mesh geometry={mainTubeGeo}>
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={isFocused ? 1.8 : 0.7}
          transparent
          opacity={isFocused ? 0.95 : 0.45}
        />
      </mesh>

      {/* Secondary Inner Feeder Ring */}
      <mesh geometry={innerTubeGeo}>
        <meshStandardMaterial
          color="#fb923c"
          emissive="#ea580c"
          emissiveIntensity={isFocused ? 1.4 : 0.5}
          transparent
          opacity={isFocused ? 0.85 : 0.35}
        />
      </mesh>

      {/* 4 Sub-Surface Kitchen Dispatch Hubs */}
      {dispatchHubs.map((pos, idx) => (
        <group key={`hub-${idx}`} position={pos}>
          <mesh>
            <boxGeometry args={[5.4, 2.1, 4.4]} />
            <meshStandardMaterial
              color="#1e293b"
              emissive="#f59e0b"
              emissiveIntensity={isFocused ? 0.4 : 0.12}
              metalness={0.8}
              roughness={0.3}
              transparent
              opacity={isFocused ? 0.9 : 0.55}
            />
          </mesh>
          <mesh position={[0, 1.12, 0]}>
            <boxGeometry args={[5.6, 0.12, 4.6]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={isFocused ? 1.8 : 0.6}
            />
          </mesh>
        </group>
      ))}

      {/* Piezo-Powered Inductive Charging Pads */}
      {chargingPads.map((pos, idx) => (
        <mesh
          key={`pad-${idx}`}
          position={pos}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1.1, 1.65, 24]} />
          <meshBasicMaterial
            color="#10b981"
            transparent
            opacity={isFocused ? 0.85 : 0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* 8 Vertical Seat-Level Lift Shafts */}
      {STADIUM_SECTIONS.map((sec) => {
        const shaftActive = robots.some(
          (r) =>
            r.targetSectionIdx === sec.idx &&
            (r.phase === 'ELEVATOR_ASCENT' ||
              r.phase === 'COMPARTMENT_OPEN' ||
              r.phase === 'ELEVATOR_DESCENT')
        );

        return (
          <group key={`shaft-${sec.idx}`} position={[sec.shaftPos[0], 2.0, sec.shaftPos[2]]}>
            <mesh>
              <cylinderGeometry args={[0.95, 0.95, 8.8, 12, 1, true]} />
              <meshBasicMaterial
                color={shaftActive ? '#10b981' : '#f59e0b'}
                transparent
                opacity={shaftActive ? 0.42 : isFocused ? 0.22 : 0.08}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Seat-level delivery arrival ring */}
            <mesh position={[0, 4.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.0, 0.08, 6, 20]} />
              <meshStandardMaterial
                color={shaftActive ? '#10b981' : '#f59e0b'}
                emissive={shaftActive ? '#10b981' : '#f59e0b'}
                emissiveIntensity={shaftActive ? 2.2 : 0.5}
              />
            </mesh>
          </group>
        );
      })}

      {/* 6 Tracked State-Driven Autonomous Delivery Rovers */}
      {robots.map((bot) => (
        <AutonomousRobot
          key={bot.id}
          robot={bot}
          highlighted={isFocused}
        />
      ))}

      <HolographicBeacon
        id="beacon-robots"
        position={[33, 6.4, 23]}
        label="SYS-02 // SUB-GRID BOTS"
        sublabel={`${ordersInTransit} ACTIVE DISPATCH`}
        color="#f59e0b"
        systemId="underground-robots"
      />
    </group>
  );
}
