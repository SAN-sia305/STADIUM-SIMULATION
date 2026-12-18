import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';
import { SensorNode } from '../shared/SensorNode';
import { HolographicBeacon } from '../shared/HolographicBeacon';

/**
 * System 1: Smart Rain Detection, Automatic Canopy & Water Conservation
 * - 16 motorized translucent PTFE canopy sails (Open / Partial / Full Seal)
 * - 12 roof-mounted acoustic/Doppler rain sensors
 * - 8 hydro-siphon downspouts -> UV Multi-Stage Filtration Unit -> 2 Storage Cisterns
 * - Cross-system supply conduit feeding filtered water to Thermal Misting Drones
 */
export function CanopyWaterSystem() {
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const rainIntensity = useStadiumStore((s) => s.canopyWater.rainIntensity);
  const canopyDeployment = useStadiumStore((s) => s.canopyWater.canopyDeployment);
  const canopyModeLabel = useStadiumStore((s) => s.canopyWater.canopyModeLabel);
  const cisternLevelPct = useStadiumStore((s) => s.canopyWater.cisternLevelPct);
  const filtrationActive = useStadiumStore((s) => s.canopyWater.filtrationActive);
  const coolingMistingEnabled = useStadiumStore(
    (s) => s.droneNetwork.coolingMistingEnabled
  );
  const simRunning = useStadiumStore((s) => s.simulationRunning);

  const rainPointsRef = useRef<THREE.Points>(null);
  const uvRingRef = useRef<THREE.Mesh>(null);
  const supplyPipeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const isFocused = activeSystem === 'canopy-water';

  const canopySegments = useMemo(() => {
    const count = 16;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return { angle };
    });
  }, []);

  const sensors = useMemo(() => {
    const count = 12;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return [
        Math.cos(angle) * 44.5,
        19.4,
        Math.sin(angle) * 33.5,
      ] as [number, number, number];
    });
  }, []);

  const downspouts = useMemo(() => {
    const count = 8;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.PI / 8;
      return [
        Math.cos(angle) * 44.2,
        9.4,
        Math.sin(angle) * 33.2,
      ] as [number, number, number];
    });
  }, []);

  // Conduit connecting Cistern A to Drone Misting Refill Pad
  const droneWaterSupplyGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-36, 3.2, -36),
      new THREE.Vector3(-30, 3.2, -32),
      new THREE.Vector3(-25, 5.8, -24),
      new THREE.Vector3(-22, 11.2, -16),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.16, 8, false);
  }, []);

  // Conduit connecting North Downspout to UV Filtration -> Cisterns
  const filtrationFeedGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-14, 1.2, -36),
      new THREE.Vector3(-22, 1.6, -36),
      new THREE.Vector3(-32, 2.2, -36),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.22, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      droneWaterSupplyGeo.dispose();
      filtrationFeedGeo.dispose();
    };
  }, [droneWaterSupplyGeo, filtrationFeedGeo]);

  const rainCount = 460;
  const rainPositions = useMemo(() => {
    const arr = new Float32Array(rainCount * 3);
    // Deterministic quasi-random distribution (Halton/LCG) for rain particles
    for (let i = 0; i < rainCount; i++) {
      const hx = ((i * 73 + 19) % 461) / 461 - 0.5;
      const hy = ((i * 137 + 43) % 397) / 397;
      const hz = ((i * 211 + 67) % 439) / 439 - 0.5;
      arr[i * 3] = hx * 115;
      arr[i * 3 + 1] = 2 + hy * 38;
      arr[i * 3 + 2] = hz * 95;
    }
    return arr;
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (rainPointsRef.current && rainIntensity >= 15 && simRunning) {
      const posAttr = rainPointsRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const fallSpeed = 16 + (rainIntensity / 100) * 28;

      for (let i = 0; i < rainCount; i++) {
        arr[i * 3 + 1] -= fallSpeed * Math.min(delta, 0.1);
        if (arr[i * 3 + 1] < 0.5) {
          arr[i * 3 + 1] = 38 + (i % 7);
        }
      }
      posAttr.needsUpdate = true;
    }

    if (uvRingRef.current && filtrationActive) {
      uvRingRef.current.rotation.z = t * (1.2 + (rainIntensity / 100) * 3.0);
    }

    if (supplyPipeMatRef.current) {
      supplyPipeMatRef.current.emissiveIntensity = coolingMistingEnabled
        ? 0.9 + Math.sin(t * 4) * 0.45
        : 0.15;
    }
  });

  const deployFactor = canopyDeployment / 100;
  const cisternFillHeight = Math.max(0.4, (cisternLevelPct / 100) * 4.2);

  return (
    <group>
      {/* Retractable Translucent Canopy Sails */}
      {canopySegments.map((seg, i) => {
        const sailLen = 4 + deployFactor * 26.5;
        const radialMid = 31.2 - sailLen * 0.48;
        const x = Math.cos(seg.angle) * radialMid * 1.15;
        const z = Math.sin(seg.angle) * radialMid * 0.86;

        return (
          <mesh
            key={`sail-${i}`}
            position={[x, 19.05 - deployFactor * 0.25, z]}
            rotation={[0, -seg.angle, -0.05]}
          >
            <boxGeometry args={[sailLen, 0.12, 9.2]} />
            <meshPhysicalMaterial
              color={isFocused ? '#38bdf8' : '#7dd3fc'}
              emissive="#0284c7"
              emissiveIntensity={isFocused ? 0.55 : 0.22}
              transparent
              opacity={0.42 + deployFactor * 0.32}
              roughness={0.2}
              metalness={0.1}
            />
          </mesh>
        );
      })}

      {/* Acoustic & Doppler Rain Sensors */}
      {sensors.map((pos, idx) => (
        <SensorNode
          key={`rain-sensor-${idx}`}
          position={pos}
          color="#38bdf8"
          active={rainIntensity > 15 || isFocused}
          pulseSpeed={1 + (rainIntensity / 100) * 2.5}
          scale={isFocused ? 1.25 : 0.95}
        />
      ))}

      {/* Hydro-Siphon Downspout Pipes */}
      {downspouts.map((pos, idx) => (
        <mesh key={`pipe-${idx}`} position={pos}>
          <cylinderGeometry args={[0.24, 0.24, 18.4, 8]} />
          <meshStandardMaterial
            color="#0284c7"
            emissive="#38bdf8"
            emissiveIntensity={
              rainIntensity > 20
                ? 0.6 + (rainIntensity / 100) * 1.5
                : isFocused
                  ? 0.75
                  : 0.18
            }
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* UV Multi-Stage Filtration Module */}
      <group position={[-22, 1.5, -36]}>
        <mesh>
          <boxGeometry args={[4.4, 2.4, 3.2]} />
          <meshStandardMaterial
            color="#0f172a"
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.2, 1.65]} ref={uvRingRef}>
          <torusGeometry args={[0.75, 0.12, 8, 24]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={filtrationActive ? 1.8 : 0.3}
          />
        </mesh>
      </group>

      {/* Filtration Intake Feed Pipe */}
      <mesh geometry={filtrationFeedGeo}>
        <meshStandardMaterial
          color="#0ea5e9"
          emissive="#38bdf8"
          emissiveIntensity={filtrationActive ? 1.2 : 0.2}
        />
      </mesh>

      {/* Cross-System Pipe: Cistern -> Thermal Drone Misting Refill */}
      <mesh geometry={droneWaterSupplyGeo}>
        <meshStandardMaterial
          ref={supplyPipeMatRef}
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.0}
          transparent
          opacity={0.82}
        />
      </mesh>

      {/* Two Translucent Greywater Storage Cisterns */}
      {([-36, 36] as number[]).map((xPos, idx) => (
        <group key={`cistern-${idx}`} position={[xPos, 2.4, -36]}>
          <mesh>
            <cylinderGeometry args={[3.4, 3.4, 4.8, 24]} />
            <meshStandardMaterial
              color="#0f172a"
              transparent
              opacity={0.38}
              metalness={0.8}
              roughness={0.15}
            />
          </mesh>
          <mesh position={[0, -2.2 + cisternFillHeight / 2, 0]}>
            <cylinderGeometry args={[3.15, 3.15, cisternFillHeight, 24]} />
            <meshStandardMaterial
              color="#0ea5e9"
              emissive="#38bdf8"
              emissiveIntensity={isFocused ? 1.0 : 0.5}
              transparent
              opacity={0.85}
            />
          </mesh>
          <mesh position={[0, 2.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.45, 0.12, 8, 28]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={1.4}
            />
          </mesh>
        </group>
      ))}

      {/* Rain Curtain Particles */}
      {rainIntensity >= 15 && (
        <points ref={rainPointsRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[rainPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#7dd3fc"
            size={0.36}
            transparent
            opacity={0.35 + (rainIntensity / 100) * 0.45}
          />
        </points>
      )}

      <HolographicBeacon
        id="beacon-canopy"
        position={[32, 20.5, 18]}
        label="SYS-01 // HYDRO-CANOPY"
        sublabel={`${canopyModeLabel} (${Math.round(canopyDeployment)}%)`}
        color="#38bdf8"
        systemId="canopy-water"
      />
    </group>
  );
}
