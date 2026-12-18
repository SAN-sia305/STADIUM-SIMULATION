import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';

/**
 * Futuristic elliptical roof ring, InstancedMesh cantilever trusses (1 draw call),
 * 4 floodlight pod clusters, and central suspended Halo Scoreboard with live CanvasTexture.
 */
export function StadiumRoof() {
  const haloRingRef = useRef<THREE.Mesh>(null);
  const trussesRef = useRef<THREE.InstancedMesh>(null);

  const envMode = useStadiumStore((s) => s.environmentMode);
  const goalCelebration = useStadiumStore(
    (s) => s.piezoFlooring.goalCelebrationActive
  );

  const floodGlow =
    envMode === 'night' ? 2.4 : envMode === 'sunset' ? 1.4 : 0.25;

  // Procedural LED Halo Scoreboard display texture
  const scoreboardTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

      // Repeat display across 360-degree cylinder
      for (let rep = 0; rep < 2; rep++) {
        const offsetX = rep * 512;
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 26px monospace';
        ctx.fillText('AETHERIA ARENA // LIVE', offsetX + 36, 56);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 54px sans-serif';
        ctx.fillText('ATH  2  -  1  NXS', offsetX + 36, 126);

        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 22px monospace';
        ctx.fillText('NET ENERGY POSITIVE', offsetX + 36, 166);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      scoreboardTexture.dispose();
    };
  }, [scoreboardTexture]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const count = 24;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const x = Math.cos(angle) * 38.5;
      const z = Math.sin(angle) * 28.0;
      dummy.position.set(x, 18.85, z);
      dummy.rotation.set(0, -angle, 0.04);
      dummy.updateMatrix();
      trussesRef.current?.setMatrixAt(i, dummy.matrix);
    }
    if (trussesRef.current) trussesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    if (haloRingRef.current) {
      haloRingRef.current.rotation.z = clock.getElapsedTime() * 0.15;
    }
  });

  const floodlightPods: [number, number, number, number][] = [
    [28, 19.3, 19, Math.atan2(28, 19)],
    [-28, 19.3, 19, Math.atan2(-28, 19)],
    [28, 19.3, -19, Math.atan2(28, -19)],
    [-28, 19.3, -19, Math.atan2(-28, -19)],
  ];

  return (
    <group>
      {/* Outer Compression Truss Ring */}
      <mesh
        position={[0, 18.6, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[45.5, 34.5, 1]}
      >
        <torusGeometry args={[1, 0.032, 10, 64]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.22} />
      </mesh>

      {/* Outer Neon Crown Accent */}
      <mesh
        position={[0, 19.25, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[45.6, 34.6, 1]}
      >
        <torusGeometry args={[1, 0.008, 6, 64]} />
        <meshStandardMaterial
          color={goalCelebration ? '#fbbf24' : '#38bdf8'}
          emissive={goalCelebration ? '#fbbf24' : '#38bdf8'}
          emissiveIntensity={goalCelebration ? 2.4 : floodGlow * 0.75}
        />
      </mesh>

      {/* Inner Oculus Tension Ring */}
      <mesh
        position={[0, 19.1, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[31.2, 21.5, 1]}
      >
        <torusGeometry args={[1, 0.018, 8, 64]} />
        <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 4 Roof Floodlight Pod Clusters */}
      {floodlightPods.map(([px, py, pz, rotY], i) => (
        <group key={`flood-${i}`} position={[px, py, pz]} rotation={[0, rotY, 0]}>
          <mesh>
            <boxGeometry args={[3.4, 0.7, 0.9]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.15, -0.48]}>
            <boxGeometry args={[3.0, 0.45, 0.12]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive="#e0f2fe"
              emissiveIntensity={floodGlow}
            />
          </mesh>
        </group>
      ))}

      {/* Instanced 24 Radial Cantilever Roof Trusses */}
      <instancedMesh ref={trussesRef} args={[undefined, undefined, 24]}>
        <boxGeometry args={[14.5, 0.45, 0.42]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
      </instancedMesh>

      {/* Central Suspended Halo Scoreboard */}
      <group position={[0, 16.4, 0]}>
        <mesh>
          <cylinderGeometry args={[7.4, 7.0, 2.2, 32, 1, true]} />
          <meshStandardMaterial
            map={scoreboardTexture}
            emissiveMap={scoreboardTexture}
            emissive="#ffffff"
            emissiveIntensity={envMode === 'day' ? 0.65 : 1.15}
            metalness={0.4}
            roughness={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[7.4, 0.12, 8, 48]} />
          <meshStandardMaterial
            color={goalCelebration ? '#fbbf24' : '#22d3ee'}
            emissive={goalCelebration ? '#fbbf24' : '#22d3ee'}
            emissiveIntensity={2.0}
          />
        </mesh>
        <mesh
          ref={haloRingRef}
          position={[0, -1.15, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[7.0, 0.12, 8, 48]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={2.0}
          />
        </mesh>

        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
          <mesh
            key={`cable-${i}`}
            position={[Math.cos(ang) * 14, 1.6, Math.sin(ang) * 10]}
            rotation={[0, -ang, 0.2]}
          >
            <cylinderGeometry args={[0.04, 0.04, 16, 6]} />
            <meshBasicMaterial color="#475569" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
