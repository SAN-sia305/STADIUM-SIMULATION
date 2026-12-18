const IS_PROD = import.meta.env.PROD;

export interface AppHealthSnapshot {
  status: 'healthy' | 'degraded';
  app: string;
  version: string;
  mode: string;
  simTimeSeconds: number;
  webglAvailable: boolean;
  lastError: string | null;
  updatedAt: string;
}

const healthState: AppHealthSnapshot = {
  status: 'healthy',
  app: import.meta.env.VITE_APP_TITLE || 'Aetheria Arena Digital Twin',
  version: import.meta.env.VITE_APP_VERSION || '2.0.0',
  mode: import.meta.env.MODE,
  simTimeSeconds: 0,
  webglAvailable: true,
  lastError: null,
  updatedAt: new Date().toISOString(),
};

export const logger = {
  info(scope: string, message: string, data?: unknown) {
    if (!IS_PROD) {
      console.info(`[${scope}] ${message}`, data ?? '');
    }
  },
  warn(scope: string, message: string, data?: unknown) {
    console.warn(`[${scope}] ${message}`, data ?? '');
  },
  error(scope: string, message: string, err?: unknown) {
    healthState.status = 'degraded';
    healthState.lastError = `${scope}: ${message}`;
    healthState.updatedAt = new Date().toISOString();
    console.error(`[${scope}] ${message}`, err ?? '');
  },
  updateHealth(partial: Partial<AppHealthSnapshot>) {
    Object.assign(healthState, partial, {
      updatedAt: new Date().toISOString(),
    });
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>).__STADIUM_HEALTH__ = {
        ...healthState,
      };
    }
  },
  getHealth(): AppHealthSnapshot {
    return { ...healthState };
  },
};

export function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const supported = Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
    logger.updateHealth({ webglAvailable: supported });
    return supported;
  } catch {
    logger.updateHealth({ webglAvailable: false, status: 'degraded' });
    return false;
  }
}
