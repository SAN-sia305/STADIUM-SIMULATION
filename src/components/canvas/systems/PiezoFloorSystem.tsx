import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';
import { EnergyTileGrid } from '../shared/EnergyTileGrid';
import { HolographicBeacon } from '../shared/HolographicBeacon';

/**
 * System 4: Piezoelectric Footstep Energy Harvesting Flooring
 * - Kinetic tile matrices on Entry Plazas reacting to crowd density & Goal Celebrations
 * - Instanced animated crowd footfall agents moving across the plazas
 * - Modular LFP Battery Storage Vault displaying real-time charge percentage
 * - Traveling electricity pulses flowing through underground conduits to Robots & Sensors
 */
export function PiezoFloorSystem() {
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const crowdDensityPct = useStadiumStore(
    (s) => s.piezoFlooring.crowdDensityPct
  );
  const pulseEnabled = useStadiumStore(
    (s) => s.piezoFlooring.pulseVisualizerEnabled
  );
  const batteryPct = useStadiumStore((s) => s.piezoFlooring.batteryPct);
  const goalCelebration = useStadiumStore(
    (s) => s.piezoFlooring.goalCelebrationActive
  );
  const simRunning = useStadiumStore((s) => s.simulationRunning);

  const conduitMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const crowdMeshRef = useRef<THREE.InstancedMesh>(null);
  const pulseOrbsRef = useRef<THREE.InstancedMesh>(null);

  const isFocused = activeSystem === 'piezo-flooring';

  // Conduit 1: South Plaza -> Battery Vault -> Sub-Grid Robot Charging Dock
  const robotFeedCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.25, 46),
        new THREE.Vector3(10, 0.35, 40),
        new THREE.Vector3(18, 0.8, 37),
        new THREE.Vector3(12, -1.3, 29),
        new THREE.Vector3(0, -2.2, 22.5),
      ]),
    []
  );
  const powerConduitGeo = useMemo(
    () => new THREE.TubeGeometry(robotFeedCurve, 40, 0.18, 8, false),
    [robotFeedCurve]
  );

  // Conduit 2: Battery Vault -> Stadium IoT & Lighting Ring
  const lightingFeedCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(18, 1.4, 37),
        new THREE.Vector3(28, 3.0, 32),
        new THREE.Vector3(31.4, 5.65, 0),
      ]),
    []
  );
  const lightingConduitGeo = useMemo(
    () => new THREE.TubeGeometry(lightingFeedCurve, 28, 0.14, 8, false),
    [lightingFeedCurve]
  );

  useEffect(() => {
    return () => {
      powerConduitGeo.dispose();
      lightingConduitGeo.dispose();
    };
  }, [powerConduitGeo, lightingConduitGeo]);

  // 56 instanced crowd pedestrians walking across South & North plazas
  const crowdCount = 56;
  const crowdDummy = useMemo(() => new THREE.Object3D(), []);
  const crowdSeeds = useMemo(
    () =>
      Array.from({ length: crowdCount }, (_, i) => ({
        laneX: ((i % 7) - 3) * 1.9,
        baseZ: i < 28 ? 40 + (i % 4) * 3.5 : -40 - (i % 4) * 3.5,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 0.7 + (i % 5) * 0.18,
        phase: i * 0.73,
      })),
    []
  );

  // 12 electricity pulse orbs flowing along conduits
  const orbCount = 12;
  const orbDummy = useMemo(() => new THREE.Object3D(), []);
  const orbPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (conduitMatRef.current) {
      const pulse = 0.8 + Math.sin(t * (goalCelebration ? 10 : 4)) * 0.5;
      conduitMatRef.current.emissiveIntensity =
        (goalCelebration ? 2.4 : isFocused ? 1.8 : 0.9) *
        (0.4 + (crowdDensityPct / 100) * 0.9) *
        pulse;
    }

    // Animate crowd agents
    if (crowdMeshRef.current && simRunning) {
      const activeRatio = goalCelebration ? 1 : crowdDensityPct / 100;
      const visibleLimit = Math.max(6, Math.round(crowdCount * activeRatio));

      for (let i = 0; i < crowdCount; i++) {
        if (i >= visibleLimit) {
          crowdDummy.scale.set(0, 0, 0);
          crowdDummy.updateMatrix();
          crowdMeshRef.current.setMatrixAt(i, crowdDummy.matrix);
          continue;
        }
        const seed = crowdSeeds[i];
        const walkSpan = ((t * seed.speed * seed.dir + seed.phase) % 14 + 14) % 14 - 7;
        const z = seed.baseZ + walkSpan;
        const jumpY = goalCelebration
          ? Math.abs(Math.sin(t * 9.5 + seed.phase)) * 0.75
          : Math.abs(Math.sin(t * 5.0 + seed.phase)) * 0.12;

        crowdDummy.position.set(seed.laneX, 0.55 + jumpY, z);
        crowdDummy.scale.set(1, 1, 1);
        crowdDummy.updateMatrix();
        crowdMeshRef.current.setMatrixAt(i, crowdDummy.matrix);
      }
      crowdMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate electricity pulse orbs traveling through underground conduits
    if (pulseOrbsRef.current && simRunning) {
      const flowSpeed = goalCelebration
        ? 0.55
        : 0.15 + (crowdDensityPct / 100) * 0.22;

      for (let i = 0; i < orbCount; i++) {
        const u = ((t * flowSpeed + i / orbCount) % 1 + 1) % 1;
        if (i < 8) {
          robotFeedCurve.getPointAt(u, orbPos);
        } else {
          lightingFeedCurve.getPointAt(u, orbPos);
        }
        const s = goalCelebration ? 1.45 : 1.0;
        orbDummy.position.copy(orbPos);
        orbDummy.scale.set(s, s, s);
        orbDummy.updateMatrix();
        pulseOrbsRef.current.setMatrixAt(i, orbDummy.matrix);
      }
      pulseOrbsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const activeBars = Math.round((batteryPct / 100) * 4);
  const pulseColor = goalCelebration ? '#fbbf24' : '#10b981';

  return (
    <group>
      {/* South & North Entry Plaza Piezo Arrays */}
      <EnergyTileGrid
        center={[0, 0.16, 46]}
        rows={9}
        cols={7}
        tileSize={1.75}
        gap={0.22}
        crowdDensityPct={crowdDensityPct}
        pulseEnabled={pulseEnabled}
        highlighted={isFocused}
        goalCelebration={goalCelebration}
      />
      <EnergyTileGrid
        center={[0, 0.16, -46]}
        rows={9}
        cols={7}
        tileSize={1.75}
        gap={0.22}
        crowdDensityPct={crowdDensityPct}
        pulseEnabled={pulseEnabled}
        highlighted={isFocused}
        goalCelebration={goalCelebration}
      />

      {/* East & West Transit Approach Piezo Strips */}
      <EnergyTileGrid
        center={[54, 0.16, 0]}
        rows={4}
        cols={6}
        tileSize={1.6}
        gap={0.2}
        crowdDensityPct={crowdDensityPct}
        pulseEnabled={pulseEnabled}
        highlighted={isFocused}
        goalCelebration={goalCelebration}
      />
      <EnergyTileGrid
        center={[-54, 0.16, 0]}
        rows={4}
        cols={6}
        tileSize={1.6}
        gap={0.2}
        crowdDensityPct={crowdDensityPct}
        pulseEnabled={pulseEnabled}
        highlighted={isFocused}
        goalCelebration={goalCelebration}
      />

      {/* Animated Crowd Footfall Agents */}
      <instancedMesh ref={crowdMeshRef} args={[undefined, undefined, crowdCount]}>
        <capsuleGeometry args={[0.22, 0.55, 4, 8]} />
        <meshStandardMaterial
          color={goalCelebration ? '#fbbf24' : '#38bdf8'}
          emissive={goalCelebration ? '#f59e0b' : '#0ea5e9'}
          emissiveIntensity={goalCelebration ? 1.8 : 0.9}
        />
      </instancedMesh>

      {/* Stadium LFP Battery Storage Vault */}
      <group position={[18, 1.5, 37]}>
        <mesh>
          <boxGeometry args={[4.8, 2.8, 3.4]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* 4 Glowing Charge Level Bars */}
        {[-1.5, -0.5, 0.5, 1.5].map((xOff, idx) => {
          const lit = idx < activeBars;
          return (
            <mesh key={`bat-bar-${idx}`} position={[xOff, 0.1, 1.74]}>
              <boxGeometry args={[0.62, 1.8, 0.1]} />
              <meshStandardMaterial
                color={lit ? '#10b981' : '#1e293b'}
                emissive={lit ? '#10b981' : '#000000'}
                emissiveIntensity={lit ? 1.8 : 0}
              />
            </mesh>
          );
        })}
      </group>

      {/* Power Conduits (Piezo -> Battery Vault -> Sub-Grid & Lighting) */}
      <mesh geometry={powerConduitGeo}>
        <meshStandardMaterial
          ref={conduitMatRef}
          color={pulseColor}
          emissive={pulseColor}
          emissiveIntensity={1.2}
          transparent
          opacity={0.82}
        />
      </mesh>
      <mesh geometry={lightingConduitGeo}>
        <meshStandardMaterial
          color={pulseColor}
          emissive={pulseColor}
          emissiveIntensity={isFocused ? 1.4 : 0.7}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Animated Traveling Electricity Orbs */}
      <instancedMesh ref={pulseOrbsRef} args={[undefined, undefined, orbCount]}>
        <sphereGeometry args={[0.32, 10, 10]} />
        <meshStandardMaterial
          color={goalCelebration ? '#fef08a' : '#6ee7b7'}
          emissive={pulseColor}
          emissiveIntensity={2.6}
        />
      </instancedMesh>

      <HolographicBeacon
        id="beacon-piezo"
        position={[0, 0.5, 42]}
        label="SYS-04 // PIEZO PLAZA"
        sublabel={
          goalCelebration
            ? 'GOAL SURGE +240 kW'
            : `${Math.round(batteryPct)}% VAULT`
        }
        color={pulseColor}
        systemId="piezo-flooring"
      />
    </group>
  );
}
