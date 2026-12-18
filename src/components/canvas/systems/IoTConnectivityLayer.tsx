import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';

/**
 * Visualizes live IoT sensor connectivity and cross-system AI telemetry data flows
 * connecting the central Halo AI Core with all 4 smart-stadium subsystems.
 */
export function IoTConnectivityLayer() {
  const showIoTMesh = useStadiumStore((s) => s.showIoTMesh);
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const simRunning = useStadiumStore((s) => s.simulationRunning);
  const packetsRef = useRef<THREE.InstancedMesh>(null);

  const curves = useMemo(() => {
    // 4 primary AI & IoT telemetry arcs linking subsystems to Halo AI Core
    return [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(32, 19.5, 18),
        new THREE.Vector3(16, 22, 9),
        new THREE.Vector3(0, 16.4, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-24, 15.5, 16),
        new THREE.Vector3(-12, 19, 8),
        new THREE.Vector3(0, 16.4, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.5, 42),
        new THREE.Vector3(12, 9, 24),
        new THREE.Vector3(0, 16.4, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(33, -1.5, 23),
        new THREE.Vector3(18, 8, 12),
        new THREE.Vector3(0, 16.4, 0),
      ]),
    ];
  }, []);

  const tubeGeometries = useMemo(
    () => curves.map((c) => new THREE.TubeGeometry(c, 28, 0.07, 6, false)),
    [curves]
  );

  // Cleanly dispose procedural TubeGeometries on unmount
  useEffect(() => {
    return () => {
      tubeGeometries.forEach((geo) => geo.dispose());
    };
  }, [tubeGeometries]);

  const packetCount = 12;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const vec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (!showIoTMesh || !packetsRef.current || !simRunning) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < packetCount; i++) {
      const curveIdx = i % curves.length;
      const u = ((t * 0.35 + i * 0.27) % 1 + 1) % 1;
      curves[curveIdx].getPointAt(u, vec);
      dummy.position.copy(vec);
      dummy.updateMatrix();
      packetsRef.current.setMatrixAt(i, dummy.matrix);
    }
    packetsRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!showIoTMesh) return null;

  const arcColors = ['#38bdf8', '#a855f7', '#10b981', '#f59e0b'];

  return (
    <group>
      {tubeGeometries.map((geo, idx) => (
        <mesh key={`iot-arc-${idx}`} geometry={geo}>
          <meshBasicMaterial
            color={arcColors[idx]}
            transparent
            opacity={activeSystem === 'overview' ? 0.38 : 0.2}
          />
        </mesh>
      ))}

      <instancedMesh ref={packetsRef} args={[undefined, undefined, packetCount]}>
        <sphereGeometry args={[0.24, 8, 8]} />
        <meshBasicMaterial color="#67e8f9" />
      </instancedMesh>
    </group>
  );
}
