import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BatteryCharging,
  Bot,
  ChevronRight,
  Cpu,
  Crosshair,
  Droplets,
  Flame,
  Footprints,
  LogOut,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Thermometer,
  Video,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useStadiumStore } from '../../state/useStadiumStore';
import { STADIUM_SECTIONS, SYSTEMS_METADATA } from '../../utils/constants';
import { STADIUM_SENSORS, getSensorLiveReading } from '../../utils/sensors';
import { GlassPanel } from './common/GlassPanel';
import { StatusBadge } from './common/StatusBadge';
import { TelemetryCard } from './common/TelemetryCard';
import { TelemetryPanel } from './TelemetryPanel';
import { TechnologyExplorer } from './TechnologyExplorer';

/**
 * Floating right-side inspector panel displaying:
 * - Two modes: "Controls & Telemetry" and "AI & IoT Tech"
 * - Full interactive controls for all 4 smart systems
 * - Live fleet/order/thermal/battery status readouts
 */
export function SystemInfoPanel() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'controls' | 'tech'>('controls');
  const [selectedSectionIdx, setSelectedSectionIdx] = useState(0);

  const activeSystem = useStadiumStore((s) => s.activeSystem);
  const setActiveSystem = useStadiumStore((s) => s.setActiveSystem);
  const followCameraMode = useStadiumStore((s) => s.followCameraMode);
  const followedRobotId = useStadiumStore((s) => s.followedRobotId);
  const setFollowCameraMode = useStadiumStore((s) => s.setFollowCameraMode);
  const exitFollowCamera = useStadiumStore((s) => s.exitFollowCamera);
  const sensorLabelMode = useStadiumStore((s) => s.sensorLabelMode);
  const setSensorLabelMode = useStadiumStore((s) => s.setSensorLabelMode);
  const selectedSensorId = useStadiumStore((s) => s.selectedSensorId);
  const setSelectedSensorId = useStadiumStore((s) => s.setSelectedSensorId);
  const storeState = useStadiumStore();
  const meta = SYSTEMS_METADATA[activeSystem];

  const dataSourceMode = useStadiumStore((s) => s.dataSourceMode);
  const canopyWater = useStadiumStore((s) => s.canopyWater);
  const undergroundRobots = useStadiumStore((s) => s.undergroundRobots);
  const droneNetwork = useStadiumStore((s) => s.droneNetwork);
  const piezoFlooring = useStadiumStore((s) => s.piezoFlooring);
  const iotSnapshot = useStadiumStore((s) => s.iotSnapshot);
  const externalWeather = useStadiumStore((s) => s.externalWeather);
  const aiDecisions = useStadiumStore((s) => s.aiDecisions);

  // Actions
  const setRainIntensity = useStadiumStore((s) => s.setRainIntensity);
  const setCanopyDeployment = useStadiumStore((s) => s.setCanopyDeployment);
  const setCanopyPreset = useStadiumStore((s) => s.setCanopyPreset);
  const toggleCanopyAutoMode = useStadiumStore((s) => s.toggleCanopyAutoMode);

  const toggleXrayTunnelMode = useStadiumStore((s) => s.toggleXrayTunnelMode);
  const toggleAutoDispatch = useStadiumStore((s) => s.toggleAutoDispatch);
  const setRobotSpeedMultiplier = useStadiumStore(
    (s) => s.setRobotSpeedMultiplier
  );
  const createDeliveryOrder = useStadiumStore((s) => s.createDeliveryOrder);

  const toggleCoolingMisting = useStadiumStore((s) => s.toggleCoolingMisting);
  const toggleSecurityPatrol = useStadiumStore((s) => s.toggleSecurityPatrol);
  const toggleThermalHeatmap = useStadiumStore((s) => s.toggleThermalHeatmap);
  const toggleGeofenceShield = useStadiumStore((s) => s.toggleGeofenceShield);
  const triggerThermalHotspot = useStadiumStore((s) => s.triggerThermalHotspot);
  const triggerRogueDroneIntrusion = useStadiumStore(
    (s) => s.triggerRogueDroneIntrusion
  );

  const setCrowdDensity = useStadiumStore((s) => s.setCrowdDensity);
  const togglePiezoPulseVisualizer = useStadiumStore(
    (s) => s.togglePiezoPulseVisualizer
  );
  const triggerGoalCelebration = useStadiumStore(
    (s) => s.triggerGoalCelebration
  );

  const currentStatus =
    activeSystem === 'canopy-water'
      ? canopyWater.status
      : activeSystem === 'underground-robots'
        ? undergroundRobots.status
        : activeSystem === 'drone-network'
          ? droneNetwork.status
          : activeSystem === 'piezo-flooring'
            ? piezoFlooring.status
            : 'optimal';

  if (collapsed) {
    return (
      <div className="pointer-events-auto mr-4 mt-2 self-start">
        <GlassPanel accentColor={meta.accentColor} className="p-1.5">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="flex items-center gap-2 px-2 py-1 font-mono text-[11px] text-slate-200 hover:text-cyan-300"
          >
            <PanelRightOpen
              className="h-4 w-4"
              style={{ color: meta.accentColor }}
            />
            <span>{meta.code}</span>
          </button>
        </GlassPanel>
      </div>
    );
  }

  return (
    <motion.aside
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-auto mr-3 mt-2 flex max-h-[calc(100%-12px)] w-[285px] flex-col sm:mr-4 sm:w-[315px] lg:w-[355px]"
    >
      <GlassPanel
        accentColor={meta.accentColor}
        className="flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="border-b border-slate-800/80 px-4 py-3">
          <div className="flex items-start justify-between">
            <div className="min-w-0 pr-2">
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-[10px] font-bold tracking-widest"
                  style={{ color: meta.accentColor }}
                >
                  {meta.code}
                </span>
                <StatusBadge status={currentStatus} />
                <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[8px] text-slate-400">
                  {dataSourceMode}
                </span>
              </div>
              <h2 className="mt-1 truncate font-[family-name:var(--font-display)] text-sm font-bold text-white">
                {meta.name}
              </h2>
              <p className="truncate text-[11px] text-slate-400">
                {meta.tagline}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
              title="Collapse Inspector"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          </div>

          {/* Controls vs Tech Explanation Tabs */}
          <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-0.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setActiveTab('controls')}
              className={`rounded-md py-1 font-semibold transition ${
                activeTab === 'controls'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Controls & Telemetry
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tech')}
              className={`rounded-md py-1 font-semibold transition ${
                activeTab === 'tech'
                  ? 'bg-slate-800 text-cyan-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI & IoT Tech
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="space-y-3 overflow-y-auto px-4 py-3">
          {activeTab === 'controls' ? (
            <>
              <p className="text-xs leading-relaxed text-slate-300">
                {meta.description}
              </p>

              {/* SYS-00: OVERVIEW */}
              {activeSystem === 'overview' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <TelemetryCard
                      label="Piezo Output"
                      value={piezoFlooring.instantOutputKw.toFixed(1)}
                      unit="kW"
                      icon={<Zap className="h-3.5 w-3.5" />}
                      accentColor="#10b981"
                    />
                    <TelemetryCard
                      label="Bowl Temp"
                      value={droneNetwork.pitchTempC.toFixed(1)}
                      unit="°C"
                      icon={<Thermometer className="h-3.5 w-3.5" />}
                      accentColor="#a855f7"
                    />
                    <TelemetryCard
                      label="Water Cistern"
                      value={canopyWater.cisternLevelPct.toFixed(1)}
                      unit="%"
                      icon={<Droplets className="h-3.5 w-3.5" />}
                      accentColor="#38bdf8"
                    />
                    <TelemetryCard
                      label="Active Bots"
                      value={undergroundRobots.ordersInTransit}
                      unit="delivering"
                      icon={<Bot className="h-3.5 w-3.5" />}
                      accentColor="#f59e0b"
                    />
                  </div>

                  {/* Live Simulated IoT Bus Readouts */}
                  <div className="rounded-lg border border-slate-800 bg-slate-900/55 p-2.5">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-slate-400">
                      <span className="flex items-center gap-1 text-cyan-300">
                        <Radio className="h-3 w-3" />
                        IoT Sensor Mesh ({iotSnapshot.sourceMode})
                      </span>
                      <span>{iotSnapshot.inverterBusVoltageV} V</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] text-slate-300">
                      <div>Rain: {iotSnapshot.rainfallMmHr} mm/h</div>
                      <div>Wind: {iotSnapshot.windSpeedKmh} km/h</div>
                      <div>Steps: {iotSnapshot.footstepsPerMin}/m</div>
                      <div>RF Floor: {iotSnapshot.rfNoiseFloorDbm} dBm</div>
                    </div>
                  </div>

                  {/* External Satellite Weather Feed (Clearly marked Simulated) */}
                  <div className="rounded-lg border border-slate-800 bg-slate-900/55 p-2.5">
                    <div className="mb-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider">
                      <span className="text-sky-300">
                        {externalWeather.sourceLabel}
                      </span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[8px] text-slate-400">
                        {externalWeather.isSimulated ? 'MOCK API' : 'LIVE API'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 font-mono text-[10px] text-slate-300">
                      <div>Cloud: {externalWeather.cloudCoverPct}%</div>
                      <div>Pressure: {externalWeather.pressureHpa} hPa</div>
                      <div>UV Index: {externalWeather.uvIndex}</div>
                      <div>
                        Storm ETA:{' '}
                        {externalWeather.stormEtaMin === null
                          ? 'Clear'
                          : `${externalWeather.stormEtaMin}m`}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* SYS-01: CANOPY & RAINWATER */}
              {activeSystem === 'canopy-water' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <TelemetryCard
                      label={`Canopy (${canopyWater.canopyModeLabel})`}
                      value={Math.round(canopyWater.canopyDeployment)}
                      unit="%"
                      accentColor={meta.accentColor}
                    />
                    <TelemetryCard
                      label="Cistern Capacity"
                      value={Math.round(
                        (canopyWater.cisternLevelPct / 100) * 1200
                      )}
                      unit={`kL (${canopyWater.cisternLevelPct.toFixed(0)}%)`}
                      icon={<Droplets className="h-3.5 w-3.5" />}
                      accentColor={meta.accentColor}
                    />
                  </div>

                  <div className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 font-mono text-slate-300">
                        <Sliders className="h-3 w-3 text-sky-400" />
                        Rainfall ({iotSnapshot.rainfallMmHr} mm/h)
                      </span>
                      <span className="font-mono font-semibold text-sky-300">
                        {canopyWater.rainIntensity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={canopyWater.rainIntensity}
                      onChange={(e) => setRainIntensity(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-sky-400"
                    />

                    {/* Quick Partial / Full / Auto Canopy Controls */}
                    <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                      <span className="text-slate-400">Canopy Mode</span>
                      <button
                        type="button"
                        onClick={toggleCanopyAutoMode}
                        className={`rounded px-2 py-0.5 ${
                          canopyWater.autoMode
                            ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/50'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {canopyWater.autoMode ? 'CLIMATE-AI AUTO' : 'MANUAL'}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                      {(
                        [
                          { id: 'open', label: 'Open 10%' },
                          { id: 'partial', label: 'Partial 55%' },
                          { id: 'full', label: 'Full 100%' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setCanopyPreset(p.id)}
                          className="rounded border border-slate-700/80 bg-slate-950/70 py-1 text-slate-300 transition hover:border-sky-400/60 hover:text-sky-200"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(canopyWater.canopyDeployment)}
                      onChange={(e) =>
                        setCanopyDeployment(Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer accent-cyan-400"
                    />
                    <div className="flex justify-between font-mono text-[10px] text-slate-400">
                      <span>UV Filter: {iotSnapshot.filtrationFlowLpm} L/m</span>
                      <span>Purity: {iotSnapshot.waterPurityNtu} NTU</span>
                    </div>
                  </div>

                  {/* Follow Camera: Rainwater Harvesting */}
                  <button
                    type="button"
                    onClick={() =>
                      followCameraMode === 'rainwater-flow'
                        ? exitFollowCamera()
                        : setFollowCameraMode('rainwater-flow')
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-[10px] font-semibold transition ${
                      followCameraMode === 'rainwater-flow'
                        ? 'border-sky-400 bg-sky-500/25 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.3)]'
                        : 'border-sky-500/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Video className="h-3.5 w-3.5 text-sky-400" />
                      {followCameraMode === 'rainwater-flow'
                        ? 'FOLLOW CAM ACTIVE • EXIT'
                        : 'FOLLOW CAMERA: RAINWATER FLOW'}
                    </span>
                    {followCameraMode === 'rainwater-flow' ? (
                      <LogOut className="h-3.5 w-3.5 text-rose-300" />
                    ) : (
                      <span className="text-[9px] text-sky-400">Gutter → Tank</span>
                    )}
                  </button>
                </>
              )}

              {/* SYS-02: UNDERGROUND ROBOTS */}
              {activeSystem === 'underground-robots' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <TelemetryCard
                      label="Delivered Today"
                      value={undergroundRobots.completedDeliveries}
                      unit="orders"
                      accentColor={meta.accentColor}
                    />
                    <TelemetryCard
                      label="Fleet Battery"
                      value={undergroundRobots.batteryReservePct.toFixed(1)}
                      unit="%"
                      icon={<BatteryCharging className="h-3.5 w-3.5" />}
                      accentColor={meta.accentColor}
                    />
                  </div>

                  {/* Order Creation & Dispatch Panel */}
                  <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-slate-300">
                      <span>Target Seat Section</span>
                      <select
                        value={selectedSectionIdx}
                        onChange={(e) =>
                          setSelectedSectionIdx(Number(e.target.value))
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[10px] text-amber-300 outline-none"
                      >
                        {STADIUM_SECTIONS.map((s) => (
                          <option key={s.idx} value={s.idx}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => createDeliveryOrder(selectedSectionIdx)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/20 py-1.5 font-mono text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/30"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create & Dispatch Order
                    </button>

                    {/* Follow Camera: Underground Delivery Robot */}
                    <button
                      type="button"
                      onClick={() =>
                        followCameraMode === 'robot-delivery'
                          ? exitFollowCamera()
                          : setFollowCameraMode('robot-delivery')
                      }
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-[10px] font-semibold transition ${
                        followCameraMode === 'robot-delivery'
                          ? 'border-amber-400 bg-amber-500/25 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.3)]'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Video className="h-3.5 w-3.5 text-amber-400" />
                        {followCameraMode === 'robot-delivery'
                          ? 'FOLLOW CAM ACTIVE • EXIT'
                          : 'FOLLOW CAMERA: DELIVERY ROBOT'}
                      </span>
                      {followCameraMode === 'robot-delivery' ? (
                        <LogOut className="h-3.5 w-3.5 text-rose-300" />
                      ) : (
                        <span className="text-[9px] text-amber-400">Tunnel → Lift</span>
                      )}
                    </button>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[10px] text-slate-300">
                        Sub-Surface X-Ray View
                      </span>
                      <button
                        type="button"
                        onClick={toggleXrayTunnelMode}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          undergroundRobots.xrayTunnelMode
                            ? 'bg-amber-500/25 text-amber-300 ring-1 ring-amber-400/50'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {undergroundRobots.xrayTunnelMode ? 'ACTIVE' : 'OFF'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-300">
                        AI Auto-Dispatch
                      </span>
                      <button
                        type="button"
                        onClick={toggleAutoDispatch}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          undergroundRobots.autoDispatchEnabled
                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {undergroundRobots.autoDispatchEnabled ? 'AUTO' : 'MANUAL'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-mono text-slate-300">
                        Rover Speed
                      </span>
                      <span className="font-mono font-semibold text-amber-300">
                        {undergroundRobots.robotSpeedMultiplier.toFixed(1)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.5}
                      step={0.1}
                      value={undergroundRobots.robotSpeedMultiplier}
                      onChange={(e) =>
                        setRobotSpeedMultiplier(Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer accent-amber-400"
                    />
                  </div>

                  {/* Live Tracked Robot Fleet Telemetry */}
                  <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Live Rover Telemetry
                    </div>
                    {undergroundRobots.robots.map((bot) => {
                      const isTracked =
                        followCameraMode === 'robot-delivery' &&
                        followedRobotId === bot.id;
                      return (
                        <button
                          key={bot.id}
                          type="button"
                          onClick={() =>
                            setFollowCameraMode('robot-delivery', bot.id)
                          }
                          title="Click to follow this rover in 3D"
                          className={`w-full rounded border px-2 py-1.5 text-left font-mono text-[10px] transition ${
                            isTracked
                              ? 'border-amber-400/70 bg-amber-500/15'
                              : 'border-slate-800/80 bg-slate-950/70 hover:border-amber-500/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1 font-semibold text-amber-300">
                              {isTracked && (
                                <Crosshair className="h-2.5 w-2.5 animate-pulse text-amber-400" />
                              )}
                              {bot.id}
                              {bot.orderId ? ` • ${bot.targetSectionName}` : ''}
                            </span>
                            <span className="text-[9px] text-slate-400">
                              {bot.phase.replace('_', ' ')} ({Math.round(bot.batteryPct)}%)
                            </span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full bg-amber-400 transition-all"
                              style={{ width: `${Math.round(bot.deliveryProgressPct)}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* SYS-03: DRONE NETWORK */}
              {activeSystem === 'drone-network' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <TelemetryCard
                      label="Avg / Peak Bowl"
                      value={`${droneNetwork.pitchTempC.toFixed(1)}°`}
                      unit={`/ ${droneNetwork.peakHotspotTempC.toFixed(1)}°C`}
                      icon={<Thermometer className="h-3.5 w-3.5" />}
                      accentColor={meta.accentColor}
                    />
                    <TelemetryCard
                      label="Airspace Shield"
                      value={droneNetwork.airspaceThreatLevel.toUpperCase()}
                      icon={
                        droneNetwork.rogueIntrusion.active ? (
                          <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                        ) : (
                          <ShieldCheck className="h-3.5 w-3.5" />
                        )
                      }
                      accentColor={
                        droneNetwork.rogueIntrusion.active
                          ? '#ef4444'
                          : meta.accentColor
                      }
                    />
                  </div>

                  {/* Rogue Intrusion Status Banner when active */}
                  {droneNetwork.rogueIntrusion.active && (
                    <div className="rounded-lg border border-rose-500/60 bg-rose-950/50 p-2 font-mono text-[10px] text-rose-200">
                      <div className="flex items-center justify-between font-bold">
                        <span className="flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                          {droneNetwork.rogueIntrusion.phase}
                        </span>
                        <span>
                          {droneNetwork.rogueIntrusion.confidencePct}% AI
                        </span>
                      </div>
                      <div className="mt-0.5 text-[9px] text-rose-300">
                        {droneNetwork.rogueIntrusion.threatClassification}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => triggerThermalHotspot()}
                        className="rounded-md border border-orange-500/40 bg-orange-500/15 px-2 py-1.5 font-mono text-[10px] font-semibold text-orange-200 transition hover:bg-orange-500/25"
                      >
                        + Thermal Hotspot
                      </button>
                      <button
                        type="button"
                        onClick={triggerRogueDroneIntrusion}
                        disabled={droneNetwork.rogueIntrusion.active}
                        className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-1.5 font-mono text-[10px] font-semibold text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-50"
                      >
                        + Rogue UAV Test
                      </button>
                    </div>

                    {/* Follow Camera: Security Drone & Interception */}
                    <button
                      type="button"
                      onClick={() =>
                        followCameraMode === 'drone-security'
                          ? exitFollowCamera()
                          : setFollowCameraMode('drone-security')
                      }
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-[10px] font-semibold transition ${
                        followCameraMode === 'drone-security'
                          ? 'border-purple-400 bg-purple-500/25 text-purple-100 shadow-[0_0_16px_rgba(168,85,247,0.35)]'
                          : 'border-purple-500/40 bg-purple-500/10 text-purple-200 hover:bg-purple-500/20'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Video className="h-3.5 w-3.5 text-purple-400" />
                        {followCameraMode === 'drone-security'
                          ? 'FOLLOW CAM ACTIVE • EXIT'
                          : 'FOLLOW CAMERA: SECURITY DRONE'}
                      </span>
                      {followCameraMode === 'drone-security' ? (
                        <LogOut className="h-3.5 w-3.5 text-rose-300" />
                      ) : (
                        <span className="text-[9px] text-purple-300">
                          {droneNetwork.rogueIntrusion.active
                            ? 'Intercepting'
                            : 'Patrol + Intercept'}
                        </span>
                      )}
                    </button>

                    {[
                      {
                        label: 'Thermal Misting Swarm',
                        active: droneNetwork.coolingMistingEnabled,
                        onClick: toggleCoolingMisting,
                        onText: 'MISTING',
                        offText: 'PAUSED',
                      },
                      {
                        label: 'Security Interceptor Patrol',
                        active: droneNetwork.securityPatrolEnabled,
                        onClick: toggleSecurityPatrol,
                        onText: 'PATROL',
                        offText: 'DOCKED',
                      },
                      {
                        label: '3D Seating Thermal Heatmap',
                        active: droneNetwork.heatmapVisible,
                        onClick: toggleThermalHeatmap,
                        onText: 'VISIBLE',
                        offText: 'HIDDEN',
                      },
                      {
                        label: '48m Geofence Airspace Dome',
                        active: droneNetwork.geofenceVisible,
                        onClick: toggleGeofenceShield,
                        onText: 'ARMED',
                        offText: 'HIDDEN',
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between"
                      >
                        <span className="font-mono text-[10px] text-slate-300">
                          {row.label}
                        </span>
                        <button
                          type="button"
                          onClick={row.onClick}
                          className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            row.active
                              ? 'bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/50'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {row.active ? row.onText : row.offText}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* SYS-04: PIEZO FLOORING & GOAL CELEBRATION */}
              {activeSystem === 'piezo-flooring' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <TelemetryCard
                      label="Instant Output"
                      value={piezoFlooring.instantOutputKw.toFixed(1)}
                      unit="kW"
                      icon={<Zap className="h-3.5 w-3.5" />}
                      accentColor={meta.accentColor}
                    />
                    <TelemetryCard
                      label="Battery Vault"
                      value={piezoFlooring.batteryPct.toFixed(1)}
                      unit={`% (${piezoFlooring.batteryKwh.toFixed(0)} kWh)`}
                      icon={<BatteryCharging className="h-3.5 w-3.5" />}
                      accentColor={meta.accentColor}
                    />
                  </div>

                  <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                    <button
                      type="button"
                      onClick={triggerGoalCelebration}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 font-mono text-[11px] font-bold transition ${
                        piezoFlooring.goalCelebrationActive
                          ? 'border-amber-400 bg-amber-500/30 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
                          : 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                      }`}
                    >
                      <Flame className="h-3.5 w-3.5" />
                      {piezoFlooring.goalCelebrationActive
                        ? `GOAL SURGE ACTIVE (${piezoFlooring.goalCelebrationTimerSec.toFixed(0)}s)`
                        : 'Trigger Goal Celebration!'}
                    </button>

                    <div className="flex items-center justify-between text-[10px]">
                      <span className="flex items-center gap-1 font-mono text-slate-300">
                        <Footprints className="h-3 w-3 text-emerald-400" />
                        Crowd Footfall Density
                      </span>
                      <span className="font-mono font-semibold text-emerald-300">
                        {piezoFlooring.crowdDensityPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={piezoFlooring.crowdDensityPct}
                      onChange={(e) => setCrowdDensity(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-emerald-400"
                    />

                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-300">
                        Kinetic Pulse Visualizer
                      </span>
                      <button
                        type="button"
                        onClick={togglePiezoPulseVisualizer}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          piezoFlooring.pulseVisualizerEnabled
                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {piezoFlooring.pulseVisualizerEnabled ? 'ON' : 'OFF'}
                      </button>
                    </div>

                    {/* Power Distribution Breakdown */}
                    <div className="space-y-1 border-t border-slate-800 pt-2 font-mono text-[10px]">
                      <div className="text-[9px] uppercase text-slate-400">
                        Micro-Grid Load Distribution
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>IoT Sensor Mesh</span>
                        <span>{piezoFlooring.sensorsLoadKw} kW</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Stadium Lighting</span>
                        <span>{piezoFlooring.lightingLoadKw} kW</span>
                      </div>
                      <div className="flex justify-between text-amber-300">
                        <span>Robot Charging Docks</span>
                        <span>{piezoFlooring.robotChargingLoadKw} kW</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Live Recharts Telemetry Graph */}
              <TelemetryPanel
                systemId={activeSystem}
                accentColor={meta.accentColor}
              />

              {/* System Sensor Identification Directory */}
              <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/55 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                    {activeSystem === 'overview'
                      ? '3D Sensor Labels'
                      : `Sensors • ${meta.code}`}
                  </span>
                  <div className="flex items-center rounded border border-slate-800 bg-slate-950 p-0.5 font-mono text-[9px]">
                    {(
                      [
                        { id: 'contextual', label: 'Smart' },
                        { id: 'all', label: 'All' },
                        { id: 'off', label: 'Off' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSensorLabelMode(m.id)}
                        className={`rounded px-1.5 py-0.5 transition ${
                          sensorLabelMode === m.id
                            ? 'bg-cyan-500/25 text-cyan-200'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                {activeSystem !== 'overview' ? (
                  <div className="grid grid-cols-1 gap-1">
                    {STADIUM_SENSORS.filter(
                      (sen) => sen.systemId === activeSystem
                    ).map((sen) => {
                      const live = getSensorLiveReading(sen.id, storeState);
                      const isSel = selectedSensorId === sen.id;
                      return (
                        <button
                          key={sen.id}
                          type="button"
                          onClick={() =>
                            setSelectedSensorId(isSel ? null : sen.id)
                          }
                          className={`flex items-center justify-between gap-2 rounded border px-2 py-1 text-left transition ${
                            isSel
                              ? 'bg-slate-900 text-white'
                              : 'border-slate-800/70 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                          }`}
                          style={{
                            borderColor: isSel ? meta.accentColor : undefined,
                          }}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[10px] font-semibold">
                              <span
                                className="mr-1.5 font-mono text-[9px]"
                                style={{ color: meta.accentColor }}
                              >
                                {sen.code}
                              </span>
                              {sen.name}
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[9px] text-cyan-300">
                            {live.reading.split('•')[0].trim()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-400">
                    Click any sensor node in 3D or switch to SYS-01..SYS-04 to inspect its sensors.
                  </p>
                )}
              </div>

              {/* Dedicated TECHNOLOGY USED Section */}
              <TechnologyExplorer
                systemId={activeSystem}
                accentColor={meta.accentColor}
              />

              {/* Cross-System Links */}
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Cross-System Interconnects
                </div>
                {meta.crossSystemLinks.map((link) => {
                  const targetMeta = SYSTEMS_METADATA[link.targetSystem];
                  return (
                    <button
                      key={link.targetSystem}
                      type="button"
                      onClick={() => setActiveSystem(link.targetSystem, true)}
                      className="group flex w-full items-start justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/50 p-2 text-left transition hover:border-slate-600 hover:bg-slate-900"
                    >
                      <div>
                        <div className="flex items-center gap-1 font-mono text-[10px] font-semibold">
                          <span style={{ color: targetMeta.accentColor }}>
                            {targetMeta.code} // {targetMeta.shortName}
                          </span>
                          <ArrowUpRight className="h-3 w-3 text-slate-500 group-hover:text-cyan-300" />
                        </div>
                        <p className="mt-0.5 text-[10px] leading-snug text-slate-400">
                          {link.relation}
                        </p>
                      </div>
                      <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-slate-300" />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* AI & IoT TECHNOLOGY EXPLANATION TAB */
            <div className="space-y-2.5">
              <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/30 p-2.5 font-mono text-[10px] text-cyan-200">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                  SIMULATED DIGITAL TWIN STREAM
                </div>
                <p className="mt-1 font-sans text-[11px] leading-snug text-slate-300">
                  All metrics are deterministically simulated from physical states
                  via decoupled <code className="text-cyan-300">ISensorDataProvider</code>{' '}
                  and AI decision services, ready for live MQTT/WebSocket hardware integration.
                </p>
              </div>

              {[
                { title: 'AI Decision Engine', text: meta.techStack.aiRole },
                { title: 'IoT Sensor Network', text: meta.techStack.iotHardware },
                {
                  title: 'Robotics & Actuation',
                  text: meta.techStack.roboticsAndActuation,
                },
                {
                  title: 'Ecosystem Integration',
                  text: meta.techStack.ecosystemRole,
                },
              ].map((block) => (
                <div
                  key={block.title}
                  className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5"
                >
                  <div
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: meta.accentColor }}
                  >
                    {block.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    {block.text}
                  </p>
                </div>
              ))}

              {/* Technical Specs Grid */}
              <div className="grid grid-cols-2 gap-1.5">
                {meta.keySpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded border border-slate-800/70 bg-slate-950/60 px-2 py-1.5"
                  >
                    <div className="text-[9px] uppercase tracking-wider text-slate-500">
                      {spec.label}
                    </div>
                    <div className="font-mono text-[11px] font-semibold text-slate-200">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Categorized TECHNOLOGY USED Explorer */}
              <TechnologyExplorer
                systemId={activeSystem}
                accentColor={meta.accentColor}
              />

              {/* Explainable AI Decisions Log */}
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Explainable AI Decisions
                </div>
                {aiDecisions.slice(0, 4).map((dec) => (
                  <div
                    key={dec.id}
                    className="rounded border border-slate-800/80 bg-slate-950/75 p-2 font-mono text-[10px]"
                  >
                    <div className="flex items-center justify-between text-cyan-300">
                      <span>{dec.engine}</span>
                      <span className="text-slate-500">
                        {dec.confidencePct.toFixed(1)}% • {dec.timestamp}
                      </span>
                    </div>
                    <div className="mt-1 space-y-0.5 font-sans text-[10px]">
                      <div className="text-slate-400">
                        <span className="font-mono text-slate-500">IN:</span>{' '}
                        {dec.inputSignal}
                      </div>
                      <div className="text-slate-200">
                        <span className="font-mono text-amber-300">COND:</span>{' '}
                        {dec.detectedCondition}
                      </div>
                      <div className="text-emerald-300">
                        <span className="font-mono text-emerald-400">ACT:</span>{' '}
                        {dec.action}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </GlassPanel>
    </motion.aside>
  );
}
