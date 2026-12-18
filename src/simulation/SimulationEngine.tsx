import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStadiumStore } from '../state/useStadiumStore';
import { logger } from '../utils/logger';

/**
 * Throttled 10 Hz Simulation Engine running inside R3F's render loop:
 * - Decouples React/Zustand UI state commits (~10 Hz) from 60 FPS WebGL animations
 * - Eliminates per-frame React re-render overhead across HUD components
 */
export function SimulationEngine() {
  const stepSimulation = useStadiumStore((s) => s.stepSimulation);
  const accRef = useRef(0);
  const healthAccRef = useRef(0);

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    accRef.current += safeDelta;
    healthAccRef.current += safeDelta;

    // Commit simulation tick at ~10 Hz (every 100ms)
    if (accRef.current >= 0.1) {
      stepSimulation(accRef.current);
      accRef.current = 0;
    }

    // Update global health snapshot every 2s
    if (healthAccRef.current >= 2.0) {
      healthAccRef.current = 0;
      logger.updateHealth({
        simTimeSeconds: Math.round(useStadiumStore.getState().simTimeSeconds),
      });
    }
  });

  return null;
}
