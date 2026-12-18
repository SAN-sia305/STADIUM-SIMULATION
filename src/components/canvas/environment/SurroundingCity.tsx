import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Surrounding smart-city expo district using InstancedMesh for skyline towers
 * and perimeter lighting pylons (cuts ~68 draw calls down to 4).
 */
export function SurroundingCity() {
  const towersRef = useRef<THREE.InstancedMesh>(null);
  const crownsRef = useRef<THREE.InstancedMesh>(null);
  const pylonPostsRef = useRef<THREE.InstancedMesh>(null);
  const pylonBulbsRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const towerCount = 22;

    for (let i = 0; i < towerCount; i++) {
      const angle = (i / towerCount) * Math.PI * 2 + 0.12;
      const dist = 78 + (i % 3) * 14;
      const w = 5 + (i % 4) * 2;
      const d = 5 + ((i + 1) % 3) * 2;
      const h = 14 + (i % 5) * 9;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      dummy.position.set(x, h / 2, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      towersRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, h + 0.15, z);
      dummy.scale.set(w * 0.9, 0.22, d * 0.9);
      dummy.updateMatrix();
      crownsRef.current?.setMatrixAt(i, dummy.matrix);

      color.set(i % 2 === 0 ? '#0ea5e9' : '#10b981');
      crownsRef.current?.setColorAt(i, color);
    }

    if (towersRef.current) towersRef.current.instanceMatrix.needsUpdate = true;
    if (crownsRef.current) {
      crownsRef.current.instanceMatrix.needsUpdate = true;
      if (crownsRef.current.instanceColor) {
        crownsRef.current.instanceColor.needsUpdate = true;
      }
    }

    const pylonCount = 12;
    for (let i = 0; i < pylonCount; i++) {
      const angle = (i / pylonCount) * Math.PI * 2;
      const x = Math.cos(angle) * 58;
      const z = Math.sin(angle) * 48;

      dummy.position.set(x, 4.5, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pylonPostsRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 9.2, z);
      dummy.updateMatrix();
      pylonBulbsRef.current?.setMatrixAt(i, dummy.matrix);
    }

    if (pylonPostsRef.current) pylonPostsRef.current.instanceMatrix.needsUpdate = true;
    if (pylonBulbsRef.current) pylonBulbsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* Infinite dark obsidian ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color="#030712" roughness={0.92} metalness={0.15} />
      </mesh>

      {/* Architectural polar grid */}
      <polarGridHelper
        args={[110, 24, 12, 64, '#0e7490', '#0f172a']}
        position={[0, 0.01, 0]}
      />

      {/* Elevated Stadium Podium Plinth */}
      <mesh position={[0, 0.06, 0]} scale={[52, 1, 41]} receiveShadow>
        <cylinderGeometry args={[1, 1.03, 0.22, 48]} />
        <meshStandardMaterial color="#0b1220" metalness={0.5} roughness={0.6} />
      </mesh>

      {/* 4 Approach Boulevards */}
      <mesh position={[0, 0.04, 48]} receiveShadow>
        <boxGeometry args={[18, 0.1, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.04, -48]} receiveShadow>
        <boxGeometry args={[18, 0.1, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[58, 0.04, 0]} receiveShadow>
        <boxGeometry args={[28, 0.1, 14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[-58, 0.04, 0]} receiveShadow>
        <boxGeometry args={[28, 0.1, 14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.3} />
      </mesh>

      {/* East & West Hyperloop Transit Hubs */}
      {[-66, 66].map((xPos, idx) => (
        <group key={`hub-${idx}`} position={[xPos, 1.5, 0]}>
          <mesh>
            <boxGeometry args={[8, 2.8, 16]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <boxGeometry args={[8.2, 0.18, 16.2]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>
      ))}

      {/* Instanced Perimeter Smart Light Pylons */}
      <instancedMesh ref={pylonPostsRef} args={[undefined, undefined, 12]}>
        <cylinderGeometry args={[0.16, 0.28, 9, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.3} />
      </instancedMesh>
      <instancedMesh ref={pylonBulbsRef} args={[undefined, undefined, 12]}>
        <sphereGeometry args={[0.32, 10, 10]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={2.0}
        />
      </instancedMesh>

      {/* Instanced Outer Smart-City District Silhouettes */}
      <instancedMesh ref={towersRef} args={[undefined, undefined, 22]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#070d19" metalness={0.75} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={crownsRef} args={[undefined, undefined, 22]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          emissive="#0ea5e9"
          emissiveIntensity={0.85}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}
