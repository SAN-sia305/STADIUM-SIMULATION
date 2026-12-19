import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStadiumStore } from '../../../state/useStadiumStore';
import { SYSTEM_COLORS } from '../../../utils/constants';
import { STADIUM_SENSORS, getSensorLiveReading } from '../../../utils/sensors';
import type { SensorDefinition } from '../../../types/stadium';
import { followTargets } from '../followCameraTargets';

interface SensorMarkerItemProps {
  sensor: SensorDefinition;
  accentColor: string;
  showAnchor: boolean;
  showLabel: boolean;
  isSelected: boolean;
  isHovered: boolean;
  isFollowMode: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

function SensorMarkerItem({
  sensor,
  accentColor,
  showAnchor,
  showLabel,
  isSelected,
  isHovered,
  isFollowMode,
  onSelect,
  onHover,
}: SensorMarkerItemProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const labelDomRef = useRef<HTMLButtonElement>(null);
  const { camera } = useThree();
  const [htmlReady, setHtmlReady] = useState(false);

  const worldPos = useMemo(
    () => new THREE.Vector3(...sensor.position),
    [sensor.position]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setHtmlReady(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  const offset = sensor.labelOffset ?? [0, 2.2, 0];
  const lineHeight = Math.max(0.8, offset[1]);

  // Live reading only computed when selected or hovered; select primitive string for Zustand v5 stability
  const liveReading = useStadiumStore((s) =>
    isSelected || isHovered ? getSensorLiveReading(sensor.id, s).reading : null
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    // Track dynamic mobile sensors (lead rover / security drone / thermal drone)
    if (sensor.dynamicTarget === 'lead-robot') {
      const bot = followTargets.robots.get('BOT-01');
      if (bot) {
        groupRef.current.position.set(bot.pos.x, bot.pos.y + 1.05, bot.pos.z);
      }
    } else if (sensor.dynamicTarget === 'security-drone') {
      const rogueActive =
        useStadiumStore.getState().droneNetwork.rogueIntrusion.active;
      const src = rogueActive
        ? followTargets.interceptorPos
        : followTargets.securityPatrolPos;
      groupRef.current.position.set(src.x, src.y + 0.55, src.z);
    } else if (sensor.dynamicTarget === 'thermal-drone') {
      const src = followTargets.thermalDronePos;
      groupRef.current.position.set(src.x, src.y + 0.55, src.z);
    }

    if (ringRef.current) {
      const t = clock.getElapsedTime();
      const s = isSelected ? 1.35 + Math.sin(t * 4) * 0.15 : 1 + Math.sin(t * 2.5) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }

    // Distance-aware fade without React re-renders
    if (labelDomRef.current) {
      groupRef.current.getWorldPosition(worldPos);
      const dist = camera.position.distanceTo(worldPos);
      const maxDist = isFollowMode ? 32 : 118;
      const visibleByDist = isSelected || isHovered || dist <= maxDist;
      const nearFade =
        dist > maxDist - 18 && !isSelected && !isHovered
          ? Math.max(0.15, (maxDist - dist) / 18)
          : 1;

      if (!showLabel || !visibleByDist) {
        labelDomRef.current.style.opacity = '0';
        labelDomRef.current.style.pointerEvents = 'none';
      } else {
        labelDomRef.current.style.opacity = String(nearFade);
        labelDomRef.current.style.pointerEvents = 'auto';
      }
    }
  });

  if (!showAnchor) return null;

  const activeHighlight = isSelected || isHovered;
  const markerColor = activeHighlight ? '#ffffff' : accentColor;

  return (
    <group ref={groupRef} position={sensor.position}>
      {/* Subtle 3D Sensor Ring & Core Node */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(sensor.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(sensor.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <ringGeometry args={[0.38, 0.56, 20]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={activeHighlight ? 0.95 : 0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(sensor.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(sensor.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <octahedronGeometry args={[activeHighlight ? 0.28 : 0.2, 0]} />
        <meshStandardMaterial
          color={markerColor}
          emissive={accentColor}
          emissiveIntensity={activeHighlight ? 2.6 : 1.5}
        />
      </mesh>

      {/* Futuristic Leader Line */}
      {showLabel && (
        <mesh position={[offset[0] * 0.5, lineHeight * 0.5, offset[2] * 0.5]}>
          <cylinderGeometry args={[0.02, 0.02, lineHeight, 6]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={activeHighlight ? 0.9 : 0.5}
          />
        </mesh>
      )}

      {/* Compact Interactive Sensor Label */}
      {htmlReady && (
        <Html position={[offset[0], lineHeight + 0.15, offset[2]]} center zIndexRange={[15, 0]}>
          <button
            ref={labelDomRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(sensor.id);
            }}
            onMouseEnter={() => onHover(sensor.id)}
            onMouseLeave={() => onHover(null)}
            className={`group flex flex-col items-start rounded-md border bg-slate-950/88 px-2 py-1 text-left backdrop-blur-md transition-transform duration-150 hover:scale-105 ${
              activeHighlight ? 'ring-1 ring-white/40' : ''
            }`}
            style={{
              borderColor: activeHighlight ? accentColor : `${accentColor}66`,
              boxShadow: activeHighlight
                ? `0 0 16px ${accentColor}66`
                : '0 4px 12px rgba(2,6,23,0.7)',
              opacity: showLabel ? 1 : 0,
              pointerEvents: showLabel ? 'auto' : 'none',
            }}
          >
            <div className="flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span
                className="font-mono text-[8px] font-bold tracking-wider whitespace-nowrap"
                style={{ color: accentColor }}
              >
                {sensor.code}
              </span>
              <span className="font-sans text-[10px] font-medium text-slate-100 whitespace-nowrap">
                {sensor.name}
              </span>
            </div>
            {liveReading && (
              <div className="mt-0.5 pl-3 font-mono text-[9px] text-cyan-200 whitespace-nowrap">
                {liveReading}
              </div>
            )}
          </button>
        </Html>
      )}
    </group>
  );
}

/**
 * Renders interactive, distance-aware, contextually filtered 3D sensor markers
 * and leader lines for all sensors across SYS-01 to SYS-04.
 */
export function SensorMarkersLayer() {
  const showLabels3D = useStadiumStore((s) => s.showLabels3D);
  const sensorLabelMode = useStadiumStore((s) => s.sensorLabelMode);
  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const selectedSensorId = useStadiumStore((s) => s.selectedSensorId);
  const hoveredSensorId = useStadiumStore((s) => s.hoveredSensorId);
  const followCameraMode = useStadiumStore((s) => s.followCameraMode);
  const setSelectedSensorId = useStadiumStore((s) => s.setSelectedSensorId);
  const setHoveredSensorId = useStadiumStore((s) => s.setHoveredSensorId);

  if (!showLabels3D || sensorLabelMode === 'off') {
    return null;
  }

  const isFollowMode = followCameraMode !== 'none';

  return (
    <group>
      {STADIUM_SENSORS.map((sensor) => {
        const isSelected = selectedSensorId === sensor.id;
        const isHovered = hoveredSensorId === sensor.id;
        const matchesSystem = activeSystem === sensor.systemId;

        const showAnchor =
          sensorLabelMode === 'all' ||
          activeSystem === 'overview' ||
          matchesSystem ||
          isSelected;

        const showLabel =
          sensorLabelMode === 'all' ||
          matchesSystem ||
          isSelected ||
          isHovered;

        return (
          <SensorMarkerItem
            key={sensor.id}
            sensor={sensor}
            accentColor={SYSTEM_COLORS[sensor.systemId]}
            showAnchor={showAnchor}
            showLabel={showLabel}
            isSelected={isSelected}
            isHovered={isHovered}
            isFollowMode={isFollowMode}
            onSelect={setSelectedSensorId}
            onHover={setHoveredSensorId}
          />
        );
      })}
    </group>
  );
}
