import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';
import type { EnvironmentMode } from '../../../types/stadium';

interface EnvTarget {
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  exposure: number;
  ambientColor: THREE.Color;
  ambientIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  sunPos: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  rimColor: THREE.Color;
  rimIntensity: number;
  floodIntensity: number;
  cloudColor: THREE.Color;
  cloudOpacity: number;
  starsOpacity: number;
  sunDiscOpacity: number;
}

const ENV_TARGETS: Record<EnvironmentMode, EnvTarget> = {
  day: {
    skyColor: new THREE.Color('#64b5f6'),
    fogColor: new THREE.Color('#90caf9'),
    fogNear: 125,
    fogFar: 290,
    exposure: 0.96,
    ambientColor: new THREE.Color('#e2e8f0'),
    ambientIntensity: 0.9,
    hemiSky: new THREE.Color('#bae6fd'),
    hemiGround: new THREE.Color('#334155'),
    hemiIntensity: 1.05,
    sunPos: new THREE.Vector3(58, 88, 42),
    sunColor: new THREE.Color('#fffbeb'),
    sunIntensity: 2.5,
    rimColor: new THREE.Color('#7dd3fc'),
    rimIntensity: 0.55,
    floodIntensity: 4,
    cloudColor: new THREE.Color('#f8fafc'),
    cloudOpacity: 0.72,
    starsOpacity: 0,
    sunDiscOpacity: 0.9,
  },
  sunset: {
    skyColor: new THREE.Color('#4a2040'),
    fogColor: new THREE.Color('#6d334c'),
    fogNear: 105,
    fogFar: 250,
    exposure: 1.15,
    ambientColor: new THREE.Color('#fdba74'),
    ambientIntensity: 0.62,
    hemiSky: new THREE.Color('#fb923c'),
    hemiGround: new THREE.Color('#1e1b4b'),
    hemiIntensity: 0.85,
    sunPos: new THREE.Vector3(-82, 20, 54),
    sunColor: new THREE.Color('#fb923c'),
    sunIntensity: 2.25,
    rimColor: new THREE.Color('#c084fc'),
    rimIntensity: 0.9,
    floodIntensity: 24,
    cloudColor: new THREE.Color('#fda4af'),
    cloudOpacity: 0.68,
    starsOpacity: 0.3,
    sunDiscOpacity: 0.95,
  },
  night: {
    skyColor: new THREE.Color('#030712'),
    fogColor: new THREE.Color('#030712'),
    fogNear: 95,
    fogFar: 220,
    exposure: 1.12,
    ambientColor: new THREE.Color('#94a3b8'),
    ambientIntensity: 0.45,
    hemiSky: new THREE.Color('#38bdf8'),
    hemiGround: new THREE.Color('#020617'),
    hemiIntensity: 0.62,
    sunPos: new THREE.Vector3(48, 72, 42),
    sunColor: new THREE.Color('#cbd5e1'),
    sunIntensity: 1.35,
    rimColor: new THREE.Color('#22d3ee'),
    rimIntensity: 0.85,
    floodIntensity: 48,
    cloudColor: new THREE.Color('#1e293b'),
    cloudOpacity: 0.32,
    starsOpacity: 1.0,
    sunDiscOpacity: 0,
  },
};

/**
 * Dynamic Day / Sunset / Night environmental system:
 * Smoothly interpolates sky, fog, exposure, sun shadows, floodlights, stars,
 * and instanced drifting clouds at 60 FPS with zero React re-renders.
 */
export function EnvironmentDirector() {
  const { scene, gl } = useThree();

  const environmentMode = useStadiumStore((s) => s.environmentMode);
  const rainIntensity = useStadiumStore((s) => s.canopyWater.rainIntensity);
  const simRunning = useStadiumStore((s) => s.simulationRunning);

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const pitchLightRef = useRef<THREE.PointLight>(null);
  const sunDiscRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.InstancedMesh>(null);
  const cloudMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const starsGroupRef = useRef<THREE.Group>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const cloudSeeds = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: ((i * 53) % 180) - 90,
        y: 52 + (i % 4) * 4.5,
        z: ((i * 79) % 150) - 75,
        sx: 7 + (i % 3) * 3.5,
        sy: 1.8 + (i % 2) * 0.9,
        sz: 4.5 + (i % 4) * 1.8,
        speed: 0.6 + (i % 3) * 0.35,
      })),
    []
  );

  // Initialize scene background & fog once
  useEffect(() => {
    const initial = ENV_TARGETS.night;
    scene.background = initial.skyColor.clone();
    scene.fog = new THREE.Fog(
      initial.fogColor.clone(),
      initial.fogNear,
      initial.fogFar
    );
  }, [scene]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const k = 1 - Math.exp(-dt * 2.2);
    const target = ENV_TARGETS[environmentMode];
    const rainDim = 1 - (rainIntensity / 100) * 0.32;

    // 1. Background & Fog smooth interpolation
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(target.skyColor, k);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(target.fogColor, k);
      scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, target.fogNear, k);
      scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, target.fogFar, k);
    }

    // 2. Tone mapping exposure
    gl.toneMappingExposure = THREE.MathUtils.lerp(
      gl.toneMappingExposure,
      target.exposure * (1 - (rainIntensity / 100) * 0.14),
      k
    );

    // 3. Ambient, Hemisphere, Sun & Rim Lights
    if (ambientRef.current) {
      ambientRef.current.color.lerp(target.ambientColor, k);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        target.ambientIntensity * rainDim,
        k
      );
    }
    if (hemiRef.current) {
      hemiRef.current.color.lerp(target.hemiSky, k);
      hemiRef.current.groundColor.lerp(target.hemiGround, k);
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        target.hemiIntensity * rainDim,
        k
      );
    }
    if (sunRef.current) {
      sunRef.current.position.lerp(target.sunPos, k);
      sunRef.current.color.lerp(target.sunColor, k);
      sunRef.current.intensity = THREE.MathUtils.lerp(
        sunRef.current.intensity,
        target.sunIntensity * rainDim,
        k
      );
    }
    if (rimRef.current) {
      rimRef.current.color.lerp(target.rimColor, k);
      rimRef.current.intensity = THREE.MathUtils.lerp(
        rimRef.current.intensity,
        target.rimIntensity,
        k
      );
    }
    if (pitchLightRef.current) {
      pitchLightRef.current.intensity = THREE.MathUtils.lerp(
        pitchLightRef.current.intensity,
        target.floodIntensity,
        k
      );
    }

    // 4. Visible Solar / Sunset Disc
    if (sunDiscRef.current) {
      sunDiscRef.current.position.lerp(
        target.sunPos.clone().multiplyScalar(1.8),
        k
      );
      const mat = sunDiscRef.current.material as THREE.MeshBasicMaterial;
      mat.color.lerp(target.sunColor, k);
      mat.opacity = THREE.MathUtils.lerp(
        mat.opacity,
        target.sunDiscOpacity * rainDim,
        k
      );
      sunDiscRef.current.visible = mat.opacity > 0.03;
    }

    // 5. Stars visibility
    if (starsGroupRef.current) {
      starsGroupRef.current.visible = environmentMode !== 'day';
    }

    // 6. Drifting Atmospheric Clouds
    if (cloudsRef.current && cloudMatRef.current) {
      const t = simRunning ? clock.getElapsedTime() : 0;
      cloudMatRef.current.color.lerp(target.cloudColor, k);
      cloudMatRef.current.opacity = THREE.MathUtils.lerp(
        cloudMatRef.current.opacity,
        Math.min(0.88, target.cloudOpacity + (rainIntensity / 100) * 0.25),
        k
      );

      for (let i = 0; i < cloudSeeds.length; i++) {
        const c = cloudSeeds[i];
        const x = (((c.x + t * c.speed + 110) % 220) + 220) % 220 - 110;
        dummy.position.set(x, c.y, c.z);
        dummy.scale.set(c.sx, c.sy, c.sz);
        dummy.updateMatrix();
        cloudsRef.current.setMatrixAt(i, dummy.matrix);
      }
      cloudsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <ambientLight ref={ambientRef} intensity={0.45} color="#94a3b8" />
      <hemisphereLight
        ref={hemiRef}
        args={['#38bdf8', '#020617', 0.62]}
        position={[0, 60, 0]}
      />

      <directionalLight
        ref={sunRef}
        position={[48, 72, 42]}
        intensity={1.35}
        color="#cbd5e1"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={10}
        shadow-camera-far={200}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
      />

      <directionalLight
        ref={rimRef}
        position={[-50, 40, -45]}
        intensity={0.85}
        color="#22d3ee"
      />

      {/* Stadium Bowl Floodlight */}
      <pointLight
        ref={pitchLightRef}
        position={[0, 22, 0]}
        intensity={48}
        distance={90}
        decay={1.35}
        color="#f0f9ff"
      />

      {/* Solar / Sunset Disc */}
      <mesh ref={sunDiscRef} position={[90, 120, 75]}>
        <sphereGeometry args={[7, 20, 20]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0} />
      </mesh>

      {/* Night / Twilight Stars */}
      <group ref={starsGroupRef}>
        <Stars
          radius={145}
          depth={40}
          count={1200}
          factor={3.0}
          saturation={0.2}
          fade
          speed={0.35}
        />
      </group>

      {/* Instanced Drifting Clouds */}
      <instancedMesh ref={cloudsRef} args={[undefined, undefined, 18]}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          ref={cloudMatRef}
          color="#1e293b"
          transparent
          opacity={0.32}
          roughness={0.95}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
