import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';
import { createEllipticalCurve } from '../../../utils/math';
import { SmartDrone } from '../shared/SmartDrone';
import { HolographicBeacon } from '../shared/HolographicBeacon';
import { followTargets } from '../followCameraTargets';

function getThermalColor(tempC: number): string {
  if (tempC >= 27.2) return '#ef4444'; // Hotspot Red
  if (tempC >= 25.0) return '#f59e0b'; // Warm Amber
  return '#0ea5e9'; // Cool Cyan
}

/**
 * System 3: AI Drone Cooling & Security Network
 * - 8-sector seating bowl thermal heatmap overlay + pulsing AI hotspot rings
 * - 6 thermal micro-misting drones + 4 high-altitude perimeter security drones
 * - 48m Geofenced Airspace Shield + live Rogue UAV intrusion & Interceptor lock beam
 */
export function DroneNetworkSystem() {
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const coolingEnabled = useStadiumStore(
    (s) => s.droneNetwork.coolingMistingEnabled
  );
  const securityEnabled = useStadiumStore(
    (s) => s.droneNetwork.securityPatrolEnabled
  );
  const heatmapVisible = useStadiumStore((s) => s.droneNetwork.heatmapVisible);
  const geofenceVisible = useStadiumStore((s) => s.droneNetwork.geofenceVisible);
  const sectors = useStadiumStore((s) => s.droneNetwork.sectors);
  const rogueIntrusion = useStadiumStore((s) => s.droneNetwork.rogueIntrusion);
  const canopyDeployment = useStadiumStore((s) => s.canopyWater.canopyDeployment);
  const simRunning = useStadiumStore((s) => s.simulationRunning);

  const rogueMeshRef = useRef<THREE.Group>(null);
  const interceptorMeshRef = useRef<THREE.Group>(null);
  const lockBeamRef = useRef<THREE.Mesh>(null);
  const strobeRef = useRef<THREE.MeshStandardMaterial>(null);

  // Pre-allocated vectors for zero-GC 60 FPS beam & drone interpolation
  const scratch = useMemo(
    () => ({
      p1: new THREE.Vector3(),
      p2: new THREE.Vector3(),
      mid: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      up: new THREE.Vector3(0, 1, 0),
      targetRogue: new THREE.Vector3(...rogueIntrusion.roguePos),
      targetInter: new THREE.Vector3(...rogueIntrusion.interceptorPos),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const isFocused = activeSystem === 'drone-network';
  const canopyClosedPenalty = canopyDeployment > 75 ? 10 : 0;

  const thermalCorridorGeo = useMemo(() => {
    const curve = createEllipticalCurve(21, 14, 13.5, 48);
    return new THREE.TubeGeometry(curve, 64, 0.08, 6, true);
  }, []);

  const securityCorridorGeo = useMemo(() => {
    const curve = createEllipticalCurve(46, 35, 27.5, 56);
    return new THREE.TubeGeometry(curve, 72, 0.1, 6, true);
  }, []);

  useEffect(() => {
    return () => {
      thermalCorridorGeo.dispose();
      securityCorridorGeo.dispose();
    };
  }, [thermalCorridorGeo, securityCorridorGeo]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (strobeRef.current) {
      strobeRef.current.emissiveIntensity =
        Math.sin(t * 14) > 0 ? 3.2 : 0.4;
    }

    if (rogueIntrusion.active) {
      const k = 1 - Math.exp(-Math.min(delta, 0.1) * 12);
      scratch.targetRogue.set(...rogueIntrusion.roguePos);
      scratch.targetInter.set(...rogueIntrusion.interceptorPos);

      if (rogueMeshRef.current) {
        rogueMeshRef.current.position.lerp(scratch.targetRogue, k);
        followTargets.roguePos.copy(rogueMeshRef.current.position);
      }
      if (interceptorMeshRef.current) {
        interceptorMeshRef.current.position.lerp(scratch.targetInter, k);
        followTargets.interceptorPos.copy(interceptorMeshRef.current.position);
      }

      if (lockBeamRef.current && rogueMeshRef.current && interceptorMeshRef.current) {
        scratch.p1.copy(interceptorMeshRef.current.position);
        scratch.p2.copy(rogueMeshRef.current.position);
        const dist = Math.max(0.1, scratch.p1.distanceTo(scratch.p2));
        scratch.mid.copy(scratch.p1).add(scratch.p2).multiplyScalar(0.5);

        lockBeamRef.current.position.copy(scratch.mid);
        lockBeamRef.current.scale.set(1, dist, 1);
        scratch.dir.copy(scratch.p2).sub(scratch.p1).normalize();
        lockBeamRef.current.quaternion.setFromUnitVectors(scratch.up, scratch.dir);
      }
    }
  });

  const geofenceColor = rogueIntrusion.active ? '#ef4444' : '#a855f7';

  return (
    <group>
      {/* 8-Sector Seating Thermal Heatmap Overlay */}
      {(heatmapVisible || isFocused) &&
        sectors.map((sec) => {
          const color = getThermalColor(sec.tempC);
          const x = Math.cos(sec.angle) * 34.0;
          const z = Math.sin(sec.angle) * 24.5;

          return (
            <group key={`thermal-sec-${sec.idx}`} position={[x, 9.2, z]}>
              <mesh rotation={[-Math.PI / 2, 0, -sec.angle]}>
                <planeGeometry args={[8.5, 11.5]} />
                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={
                    sec.hasHotspot
                      ? 0.48
                      : isFocused
                        ? 0.28
                        : 0.12
                  }
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
              {sec.hasHotspot && (
                <mesh position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[3.4, 0.14, 8, 28]} />
                  <meshStandardMaterial
                    color="#ef4444"
                    emissive="#ef4444"
                    emissiveIntensity={2.2}
                  />
                </mesh>
              )}
            </group>
          );
        })}

      {/* Geofenced Airspace Shield Dome & Perimeter Ring */}
      {(geofenceVisible || isFocused || rogueIntrusion.active) && (
        <group>
          <mesh
            position={[0, 26, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[48, 37, 1]}
          >
            <torusGeometry args={[1, 0.014, 8, 64]} />
            <meshStandardMaterial
              color={geofenceColor}
              emissive={geofenceColor}
              emissiveIntensity={rogueIntrusion.active ? 2.4 : 0.9}
              transparent
              opacity={rogueIntrusion.active ? 0.92 : isFocused ? 0.65 : 0.25}
            />
          </mesh>

          <mesh position={[0, 14, 0]} scale={[48, 22, 37]}>
            <sphereGeometry
              args={[1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.42]}
            />
            <meshBasicMaterial
              color={geofenceColor}
              wireframe
              transparent
              opacity={rogueIntrusion.active ? 0.18 : isFocused ? 0.08 : 0.025}
            />
          </mesh>
        </group>
      )}

      {/* UWB Mesh Flight Corridor Guides */}
      <mesh geometry={thermalCorridorGeo}>
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={isFocused ? 0.55 : 0.12}
        />
      </mesh>
      <mesh geometry={securityCorridorGeo}>
        <meshBasicMaterial
          color="#a855f7"
          transparent
          opacity={isFocused ? 0.6 : 0.15}
        />
      </mesh>

      {/* 6 Thermal Micro-Misting Drones */}
      {Array.from({ length: 6 }, (_, i) => (
        <SmartDrone
          key={`thermal-drone-${i}`}
          role="thermal"
          orbitRadiusX={20 + (i % 2) * 4.5}
          orbitRadiusZ={13 + (i % 2) * 3.0}
          altitude={13.2}
          phaseOffset={(i / 6) * Math.PI * 2}
          orbitSpeed={0.32}
          active={coolingEnabled && canopyDeployment <= 75}
          paused={!simRunning}
          altitudePenalty={canopyClosedPenalty}
          trackTarget={i === 0 ? 'thermal' : undefined}
        />
      ))}

      {/* 4 High-Altitude Airspace Security Sentinels */}
      {Array.from({ length: 4 }, (_, i) => (
        <SmartDrone
          key={`security-drone-${i}`}
          role="security"
          orbitRadiusX={46}
          orbitRadiusZ={35}
          altitude={27.5}
          phaseOffset={(i / 4) * Math.PI * 2 + 0.4}
          orbitSpeed={-0.22}
          active={securityEnabled}
          paused={!simRunning}
          trackTarget={i === 0 ? 'security' : undefined}
        />
      ))}

      {/* Live Rogue UAV Intruder & Interceptor Containment Sequence */}
      {rogueIntrusion.active && (
        <group>
          {/* Rogue Intruder Drone */}
          <group ref={rogueMeshRef} position={rogueIntrusion.roguePos}>
            <mesh>
              <octahedronGeometry args={[0.75, 0]} />
              <meshStandardMaterial
                ref={strobeRef}
                color="#ef4444"
                emissive="#ef4444"
                emissiveIntensity={2.5}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.35, 0.08, 6, 20]} />
              <meshBasicMaterial color="#f87171" />
            </mesh>
          </group>

          {/* High-Speed Interceptor Security Drone */}
          <group ref={interceptorMeshRef} position={rogueIntrusion.interceptorPos}>
            <mesh>
              <cylinderGeometry args={[0.45, 0.3, 0.28, 8]} />
              <meshStandardMaterial
                color="#0f172a"
                emissive="#22d3ee"
                emissiveIntensity={1.6}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.95, 0.07, 8, 24]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={2.2}
              />
            </mesh>
          </group>

          {/* RF Containment Lock Beam */}
          {(rogueIntrusion.phase === 'BREACH' ||
            rogueIntrusion.phase === 'INTERCEPTING') && (
            <mesh ref={lockBeamRef}>
              <cylinderGeometry args={[0.12, 0.12, 1, 8]} />
              <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} />
            </mesh>
          )}
        </group>
      )}

      <HolographicBeacon
        id="beacon-drones"
        position={[-24, 15.5, 16]}
        label="SYS-03 // DRONE SWARM"
        sublabel={
          rogueIntrusion.active
            ? 'INTERCEPTING UAV'
            : canopyDeployment > 75
              ? 'SHELTER HOLD'
              : `${coolingEnabled ? 'COOLING' : 'IDLE'} + SHIELD`
        }
        color={rogueIntrusion.active ? '#ef4444' : '#a855f7'}
        systemId="drone-network"
      />
    </group>
  );
}
