import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';

/**
 * Procedural 3D stadium bowl:
 * - Illuminated smart turf pitch with crisp field markings & LED perimeter ribbon
 * - Lower, mid-concourse, and upper elliptical seating tiers (with X-ray cutaway support)
 * - InstancedMesh 420 animated spectators across the bowl tiers (1 draw call)
 * - InstancedMesh 36-rib futuristic exoskeleton & 12 glowing spines (2 draw calls)
 * - 4 monumental entry portals + illuminated approach walkways
 */
export function StadiumStructure() {
  const showCutaway = useStadiumStore((s) => s.showCutawayConcourse);
  const xrayTunnel = useStadiumStore((s) => s.undergroundRobots.xrayTunnelMode);
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const envMode = useStadiumStore((s) => s.environmentMode);
  const crowdDensityPct = useStadiumStore(
    (s) => s.piezoFlooring.crowdDensityPct
  );
  const goalCelebration = useStadiumStore(
    (s) => s.piezoFlooring.goalCelebrationActive
  );
  const simRunning = useStadiumStore((s) => s.simulationRunning);

  const ribsMeshRef = useRef<THREE.InstancedMesh>(null);
  const spinesMeshRef = useRef<THREE.InstancedMesh>(null);
  const spectatorsRef = useRef<THREE.InstancedMesh>(null);

  const cutawayActive =
    showCutaway || xrayTunnel || activeSystem === 'underground-robots';
  const ribbonColor = goalCelebration ? '#fbbf24' : '#0ea5e9';
  const spineColor = goalCelebration ? '#10b981' : '#22d3ee';
  const nightGlowBoost =
    envMode === 'night' ? 1.0 : envMode === 'sunset' ? 0.72 : 0.25;

  const pitchTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const stripeCount = 16;
      const stripeW = canvas.width / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#0b3b24' : '#0f492d';
        ctx.fillRect(i * stripeW, 0, stripeW, canvas.height);
      }

      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.88)';
      ctx.lineWidth = 4;
      const pad = 42;
      ctx.strokeRect(pad, pad, canvas.width - pad * 2, canvas.height - pad * 2);

      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, pad);
      ctx.lineTo(canvas.width / 2, canvas.height - pad);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, 72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeRect(pad, canvas.height / 2 - 125, 130, 250);
      ctx.strokeRect(canvas.width - pad - 130, canvas.height / 2 - 125, 130, 250);
      ctx.strokeRect(pad, canvas.height / 2 - 60, 48, 120);
      ctx.strokeRect(canvas.width - pad - 48, canvas.height / 2 - 60, 48, 120);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      pitchTexture.dispose();
    };
  }, [pitchTexture]);

  // Populate InstancedMesh transforms once for 36 exoskeleton ribs & 12 glowing spines
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const spineDummy = new THREE.Object3D();
    const count = 36;
    let spineIdx = 0;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const x = Math.cos(angle) * 44.5;
      const z = Math.sin(angle) * 33.5;
      const rotY = -angle + Math.PI / 2;
      const isMajor = i % 3 === 0;

      dummy.position.set(x, 9.2, z);
      dummy.rotation.set(0.14, rotY, 0, 'YXZ');
      dummy.scale.set(isMajor ? 1.45 : 0.85, 1, 1);
      dummy.updateMatrix();
      ribsMeshRef.current?.setMatrixAt(i, dummy.matrix);

      if (isMajor) {
        const offsetX = Math.sin(rotY) * 0.68;
        const offsetZ = Math.cos(rotY) * 0.68;
        spineDummy.position.set(x + offsetX, 9.2, z + offsetZ);
        spineDummy.rotation.set(0.14, rotY, 0, 'YXZ');
        spineDummy.updateMatrix();
        spinesMeshRef.current?.setMatrixAt(spineIdx++, spineDummy.matrix);
      }
    }

    if (ribsMeshRef.current) ribsMeshRef.current.instanceMatrix.needsUpdate = true;
    if (spinesMeshRef.current) spinesMeshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Precompute 380 seated spectators across lower & upper bowl tiers
  const spectatorCount = 380;
  const spectatorDummy = useMemo(() => new THREE.Object3D(), []);
  const spectatorSeeds = useMemo(() => {
    const palette = ['#38bdf8', '#e2e8f0', '#fbbf24', '#34d399', '#818cf8'];
    return Array.from({ length: spectatorCount }, (_, i) => {
      const isUpper = i >= 180;
      const tierIdx = isUpper ? i % 5 : i % 4;
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const rx = isUpper ? 34.8 + tierIdx * 1.45 : 25.4 + tierIdx * 1.35;
      const rz = isUpper ? 25.3 + tierIdx * 1.3 : 16.8 + tierIdx * 1.25;
      const baseY = isUpper ? 7.3 + tierIdx * 1.25 : 1.55 + tierIdx * 0.85;
      return {
        x: Math.cos(angle) * rx,
        z: Math.sin(angle) * rz,
        baseY,
        phase: i * 0.67,
        color: new THREE.Color(palette[i % palette.length]),
      };
    });
  }, []);

  useEffect(() => {
    if (!spectatorsRef.current) return;
    spectatorSeeds.forEach((s, i) => {
      spectatorsRef.current?.setColorAt(i, s.color);
    });
    if (spectatorsRef.current.instanceColor) {
      spectatorsRef.current.instanceColor.needsUpdate = true;
    }
  }, [spectatorSeeds]);

  useFrame(({ clock }) => {
    if (!spectatorsRef.current) return;
    const t = simRunning ? clock.getElapsedTime() : 0;
    const activeCap = cutawayActive
      ? 0
      : Math.round(spectatorCount * (goalCelebration ? 1 : crowdDensityPct / 100));

    for (let i = 0; i < spectatorCount; i++) {
      if (i >= activeCap) {
        spectatorDummy.scale.set(0, 0, 0);
        spectatorDummy.updateMatrix();
        spectatorsRef.current.setMatrixAt(i, spectatorDummy.matrix);
        continue;
      }
      const s = spectatorSeeds[i];
      const bounce = goalCelebration
        ? Math.abs(Math.sin(t * 8.5 + s.phase)) * 0.45
        : Math.sin(t * 2.2 + s.phase) * 0.05;

      spectatorDummy.position.set(s.x, s.baseY + bounce, s.z);
      spectatorDummy.scale.set(1, 1, 1);
      spectatorDummy.updateMatrix();
      spectatorsRef.current.setMatrixAt(i, spectatorDummy.matrix);
    }
    spectatorsRef.current.instanceMatrix.needsUpdate = true;
  });

  const lowerSteps = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      scaleX: 25 + i * 1.35,
      scaleZ: 16.5 + i * 1.25,
      y: 1.0 + i * 0.85,
      height: 0.9,
    }));
  }, []);

  const upperSteps = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      scaleX: 34.5 + i * 1.45,
      scaleZ: 25.0 + i * 1.3,
      y: 6.7 + i * 1.25,
      height: 1.2,
    }));
  }, []);

  const gates: { pos: [number, number, number]; rot: number; label: string }[] = [
    { pos: [0, 2.8, 34.2], rot: 0, label: 'SOUTH' },
    { pos: [0, 2.8, -34.2], rot: Math.PI, label: 'NORTH' },
    { pos: [45.2, 2.8, 0], rot: Math.PI / 2, label: 'EAST' },
    { pos: [-45.2, 2.8, 0], rot: -Math.PI / 2, label: 'WEST' },
  ];

  return (
    <group>
      {/* Smart Turf Pitch */}
      <mesh
        position={[0, 0.25, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[44, 28]} />
        <meshStandardMaterial
          map={pitchTexture}
          roughness={0.78}
          metalness={0.05}
        />
      </mesh>

      {/* Pitch Apron */}
      <mesh position={[0, 0.14, 0]} scale={[24.5, 1, 16]} receiveShadow>
        <cylinderGeometry args={[1, 1, 0.2, 48]} />
        <meshStandardMaterial
          color="#0b1322"
          roughness={0.7}
          metalness={0.3}
          transparent={cutawayActive}
          opacity={cutawayActive ? 0.28 : 1}
        />
      </mesh>

      {/* Illuminated Pitch-Side Perimeter LED Ribbon */}
      <mesh position={[0, 0.72, 14.3]}>
        <boxGeometry args={[42, 0.75, 0.25]} />
        <meshStandardMaterial
          color={ribbonColor}
          emissive={ribbonColor}
          emissiveIntensity={(goalCelebration ? 2.4 : 1.2) * Math.max(0.5, nightGlowBoost)}
        />
      </mesh>
      <mesh position={[0, 0.72, -14.3]}>
        <boxGeometry args={[42, 0.75, 0.25]} />
        <meshStandardMaterial
          color={ribbonColor}
          emissive={ribbonColor}
          emissiveIntensity={(goalCelebration ? 2.4 : 1.2) * Math.max(0.5, nightGlowBoost)}
        />
      </mesh>

      {/* Lower Seating Bowl */}
      {lowerSteps.map((step, i) => (
        <mesh
          key={`lower-${i}`}
          position={[0, step.y, 0]}
          scale={[step.scaleX, 1, step.scaleZ]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[1, 0.96, step.height, 48, 1, true]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#1e293b' : '#26354d'}
            roughness={0.65}
            metalness={0.35}
            side={THREE.DoubleSide}
            transparent={cutawayActive}
            opacity={cutawayActive ? 0.18 : 0.98}
          />
        </mesh>
      ))}

      {/* Mid-Level Concourse Walkway Ring */}
      <mesh
        position={[0, 5.45, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[33.2, 24.0, 1]}
      >
        <ringGeometry args={[0.91, 1.03, 48]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive="#22d3ee"
          emissiveIntensity={cutawayActive ? 0.15 : 0.22 * nightGlowBoost}
          roughness={0.4}
          metalness={0.6}
          side={THREE.DoubleSide}
          transparent={cutawayActive}
          opacity={cutawayActive ? 0.22 : 0.95}
        />
      </mesh>

      {/* Glowing Concourse Fascia Strip */}
      <mesh
        position={[0, 5.65, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[31.4, 22.3, 1]}
      >
        <torusGeometry args={[1, 0.012, 8, 64]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.6 * Math.max(0.35, nightGlowBoost)}
        />
      </mesh>

      {/* Upper Seating Tier */}
      {upperSteps.map((step, i) => (
        <mesh
          key={`upper-${i}`}
          position={[0, step.y, 0]}
          scale={[step.scaleX, 1, step.scaleZ]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[1, 0.96, step.height, 48, 1, true]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#162033' : '#1e2c45'}
            roughness={0.6}
            metalness={0.4}
            side={THREE.DoubleSide}
            transparent={cutawayActive}
            opacity={cutawayActive ? 0.32 : 0.98}
          />
        </mesh>
      ))}

      {/* Instanced Animated Seating Bowl Spectators */}
      <instancedMesh
        ref={spectatorsRef}
        args={[undefined, undefined, spectatorCount]}
      >
        <capsuleGeometry args={[0.18, 0.32, 4, 6]} />
        <meshStandardMaterial roughness={0.6} metalness={0.2} />
      </instancedMesh>

      {/* Exterior Structural Shell Skirt */}
      <mesh position={[0, 7.6, 0]} scale={[43.4, 1, 32.4]}>
        <cylinderGeometry args={[1.01, 0.95, 14.2, 48, 1, true]} />
        <meshStandardMaterial
          color="#0b1220"
          metalness={0.8}
          roughness={0.35}
          side={THREE.DoubleSide}
          transparent
          opacity={cutawayActive ? 0.14 : 0.85}
        />
      </mesh>

      {/* Instanced 36 Exoskeleton Structural Ribs */}
      <instancedMesh ref={ribsMeshRef} args={[undefined, undefined, 36]}>
        <boxGeometry args={[0.58, 18.8, 1.3]} />
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.88}
          roughness={0.25}
          transparent={cutawayActive}
          opacity={cutawayActive ? 0.45 : 1}
        />
      </instancedMesh>

      {/* Instanced 12 Glowing Major Rib Spines */}
      <instancedMesh ref={spinesMeshRef} args={[undefined, undefined, 12]}>
        <boxGeometry args={[0.16, 17.5, 0.08]} />
        <meshStandardMaterial
          color={spineColor}
          emissive={spineColor}
          emissiveIntensity={(goalCelebration ? 2.6 : 1.4) * Math.max(0.35, nightGlowBoost)}
        />
      </instancedMesh>

      {/* 4 Monumental Stadium Gate Portals & Illuminated Walkways */}
      {gates.map((gate) => (
        <group key={gate.label} position={gate.pos} rotation={[0, gate.rot, 0]}>
          <mesh position={[-3.4, 0, 0]}>
            <boxGeometry args={[0.9, 5.4, 2.2]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[3.4, 0, 0]}>
            <boxGeometry args={[0.9, 5.4, 2.2]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 2.6, 0]}>
            <boxGeometry args={[8.2, 0.9, 2.6]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Digital Gate Signage Light Strip */}
          <mesh position={[0, 2.1, 1.15]}>
            <boxGeometry args={[6.4, 0.18, 0.12]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={2.0 * Math.max(0.4, nightGlowBoost)}
            />
          </mesh>
          {/* Illuminated Approach Walkway Curb Lights */}
          <mesh position={[-4.2, -2.65, 8.5]}>
            <boxGeometry args={[0.18, 0.12, 12]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={1.5 * Math.max(0.3, nightGlowBoost)}
            />
          </mesh>
          <mesh position={[4.2, -2.65, 8.5]}>
            <boxGeometry args={[0.18, 0.12, 12]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={1.5 * Math.max(0.3, nightGlowBoost)}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
