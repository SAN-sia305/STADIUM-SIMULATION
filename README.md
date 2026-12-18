# Aetheria Arena — Smart Stadium Digital Twin

Interactive 3D **Smart Stadium Digital Twin** built for a live technology expo showcase with **React 19**, **TypeScript**, **Vite**, **React Three Fiber**, **Drei**, **Three.js**, **Tailwind CSS**, **Framer Motion**, **Zustand**, **Recharts**, and **Lucide React**.

## Core Subsystems

1. **SYS-01 // Smart Rain & Canopy Hydro-Loop** — `CLIMATE-AI` precipitation detection, Open / Partial / Full Seal PTFE canopy sails, UV multi-stage filtration, and 1.2M-liter cisterns feeding cooling drones.
2. **SYS-02 // Underground Autonomous Food Delivery** — Sub-surface mag-guide tunnel network (X-Ray cutaway), order creation & `LOGISTICS-AI` dispatch, vertical section elevator lifts, and articulated delivery compartments.
3. **SYS-03 // AI Drone Cooling & Security Network** — 8-sector 3D seating thermal heatmap, `THERMAL-VISION-AI` hotspot misting, 48m geofenced airspace dome, and `AIRSPACE-GUARD-AI` rogue UAV interception.
4. **SYS-04 // Piezoelectric Footstep Energy Harvesting** — Instanced kinetic plaza tiles, animated crowd footfall agents, 450 kWh LFP Battery Vault, underground electricity conduits, and an interactive Goal Celebration surge.

## Key Features

- **Dynamic Lighting Modes:** Smooth 60 FPS transitions across **Day**, **Sunset**, **Night**, and **Auto** cycle (`D` / `S` / `N`).
- **8 Camera Presets:** `Aerial`, `Top Plan`, `Canopy`, `Sub-Grid`, `Airspace`, `Piezo Plaza`, `Pitch`, and `1st Person`.
- **Guided Expo Tour & Presentation Mode:** 5-step interactive tour, Welcome Guide overlay, and Full-Screen Presentation mode (`F`).
- **Explainable AI & Decoupled IoT:** `IN` / `COND` / `ACT` decision breakdowns and decoupled `ISensorDataProvider` (`SIMULATED` mode by default, ready for live MQTT/WebSocket integration).

## Project Structure

```
├── public/health.json             # Deployment health check endpoint
├── src/
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── environment/       # EnvironmentDirector, StadiumStructure, StadiumRoof, SurroundingCity
│   │   │   ├── shared/            # AutonomousRobot, SmartDrone, EnergyTileGrid, SensorNode, HolographicBeacon
│   │   │   ├── systems/           # CanopyWaterSystem, UndergroundRobotSystem, DroneNetworkSystem, PiezoFloorSystem, IoTConnectivityLayer
│   │   │   ├── CameraRig.tsx
│   │   │   └── StadiumCanvas.tsx
│   │   └── ui/                    # TopStatusBar, SystemNavigation, SystemInfoPanel, OverviewDashboard, GuidedTourBanner, IntroOverlay, common/
│   ├── simulation/
│   │   ├── services/              # iotSensorService, aiDecisionEngine, eventBus
│   │   ├── SimulationEngine.tsx
│   │   └── telemetry.ts
│   ├── state/useStadiumStore.ts   # Centralized Zustand digital twin store
│   ├── types/stadium.ts
│   └── utils/                     # constants, math, logger
├── .env.example
├── .env.production
├── PROJECT_STATUS.md
├── vercel.json
└── vite.config.ts
```

## Quick Start

```bash
npm install
npm run dev
```

## Production Build & Deployment

```bash
npm run build
npm run preview
```

See [PROJECT_STATUS.md](./PROJECT_STATUS.md) for full verification results, known limitations, and cloud deployment instructions.
