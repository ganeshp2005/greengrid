import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { EnergyNetwork3D } from '../components/3d/EnergyNetwork3D';
import { 
  Sun, Wind, Zap, Activity, Cpu, Sparkles, 
  Play, ShieldCheck, Database, HardDrive, 
  ArrowUpRight, Clock, RefreshCw, X, Radio, Eye, Layers 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const ControlRoom3D = ({ onNavigate }) => {
  const { addToast } = useToast();

  const [nodes, setNodes] = useState([]);
  const [currentEnergy, setCurrentEnergy] = useState(null);
  const [energyHistory, setEnergyHistory] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedHour, setSelectedHour] = useState(12);
  const [selected3DNode, setSelected3DNode] = useState(null);
  const [nodeDeviceData, setNodeDeviceData] = useState(null);
  const [isComputing, setIsComputing] = useState(false);
  const [lastExecResult, setLastExecResult] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gossipLogs, setGossipLogs] = useState([]);

  const loadData = async () => {
    try {
      const [nodeList, currEnergy, enHistory, taskList, gossip] = await Promise.all([
        api.getNodes(),
        api.getEnergyCurrent(),
        api.getEnergyHistory(),
        api.getTasks(),
        api.getNetworkGossip()
      ]);
      setNodes(nodeList);
      setCurrentEnergy(currEnergy);
      setEnergyHistory(enHistory);
      setTasks(taskList);
      setGossipLogs(gossip);
      setSelectedHour(currEnergy.current_hour);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 9000);
    return () => clearInterval(interval);
  }, []);

  // When a 3D node is clicked in the Three.js viewport
  const handleSelect3DObject = async (objData) => {
    setSelected3DNode(objData);
    if (objData.type === 'smarthome') {
      try {
        const devs = await api.getNodeDevices(objData.id);
        setNodeDeviceData(devs);
      } catch (err) {
        console.error(err);
      }
    } else {
      setNodeDeviceData(null);
    }
  };

  const handleHourChange = async (e) => {
    const hour = parseInt(e.target.value, 10);
    setSelectedHour(hour);
    try {
      await api.setSimulatedHour(hour);
      addToast(`Simulated grid time shifted to ${hour}:00`, 'info', 'Grid Clock Synchronized');
      loadData();
    } catch (err) {
      addToast('Error shifting simulated hour', 'error');
    }
  };

  // Run Intelligent Scheduler from 3D SCADA HUD
  const handleRunScheduler = async () => {
    setIsComputing(true);
    addToast('Intelligent Scheduler active: calculating solar windows and node allocation...', 'info', 'Autonomous Optimization');
    try {
      const result = await api.runScheduler();
      addToast(`Optimal allocation computed! ${result.allocated_count} jobs directed to clean solar nodes.`, 'success', 'Scheduler Settled');
      loadData();
    } catch (err) {
      addToast('Scheduler failed', 'error');
    } finally {
      setTimeout(() => setIsComputing(false), 2500);
    }
  };

  // Direct 1-Click execution on a chosen Smart Home from the 3D Inspector
  const handleExecuteOnHome = async (homeId) => {
    setIsComputing(true);
    addToast(`Dispatching real AI Image Convolution to ${homeId}...`, 'info', 'Task Computing');
    try {
      const res = await api.executeTask('TASK-2025-01', 'edge_detection');
      setLastExecResult(res.execution_result);
      setShowResultModal(true);
      addToast(`Real task computed on ${homeId}! Avoided ${res.execution_result?.carbon_analytics?.avoided_carbon_kg} kg CO2e. Stored in Supabase Bucket.`, 'success', 'Task Complete');
      loadData();
    } catch (err) {
      addToast(err.message || 'Execution error', 'error');
    } finally {
      setTimeout(() => setIsComputing(false), 3000);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-5.5rem)] flex flex-col justify-between select-none overflow-hidden rounded-2xl bg-navy-950 border border-slate-border">
      {/* 1. LARGE IMMERSIVE 3D SMART-ENERGY NETWORK (OCCUPIES FULL SCREEN) */}
      <div className="absolute inset-0 w-full h-full">
        <EnergyNetwork3D
          nodes={nodes}
          currentHour={selectedHour}
          isComputing={isComputing}
          selectedNodeId={selected3DNode?.id}
          onSelectNode={handleSelect3DObject}
        />
      </div>

      {/* 2. TOP INDUSTRIAL COMMAND HUD BAR */}
      <div className="relative z-20 m-3 px-4 py-2.5 rounded-2xl glass-card border border-emerald-500/40 backdrop-blur-xl shadow-glass flex flex-wrap items-center justify-between gap-3">
        {/* Left: SCADA Branding & Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-glow"></span>
            </span>
            <div className="font-extrabold text-xs sm:text-sm text-white tracking-wider font-mono">
              SCADA 3D CORE: <span className="text-emerald-glow">LIVE MONITORING</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-slate-700/80 text-xs">
            <span className="text-slate-400">Total Renewable:</span>
            <span className="font-mono font-bold text-emerald-glow text-sm">
              {currentEnergy?.total_renewable_pct ?? 98}%
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">Carbon Intensity:</span>
            <span className="font-mono text-white text-xs">
              {currentEnergy?.carbon_intensity ?? 125} g/kWh
            </span>
          </div>
        </div>

        {/* Center: Interactive Grid Time Stepper */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-navy-900/90 border border-slate-700 text-xs text-slate-300">
          <Clock className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
          <span className="hidden sm:inline text-slate-400 font-medium">Grid Time:</span>
          <select
            value={selectedHour}
            onChange={handleHourChange}
            className="bg-navy-950 border border-slate-600 rounded px-2 py-0.5 text-emerald-glow font-mono font-bold text-xs focus:outline-none focus:border-emerald-glow"
          >
            {Array.from({ length: 24 }).map((_, h) => (
              <option key={h} value={h}>
                {h % 12 === 0 ? 12 : h % 12}:00 {h >= 12 ? 'PM' : 'AM'} {h >= 10 && h <= 14 ? '★ PEAK SOLAR' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Right: Master Scheduler Dispatch Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRunScheduler}
            disabled={isComputing}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-neon-green hover:from-emerald-400 text-navy-950 font-black text-xs shadow-glow-emerald transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isComputing ? 'Surging Energy to Nodes...' : 'Run Intelligent Scheduler'}</span>
          </button>
        </div>
      </div>

      {/* 2.1 3D OBJECT QUICK IDENTIFIER & SELECTOR STRIP (INSTANT IDENTIFICATION) */}
      <div className="relative z-20 mx-3 px-3 py-1.5 rounded-xl bg-navy-950/90 backdrop-blur-md border border-slate-700/80 flex items-center gap-2 overflow-x-auto text-[11px] select-none shadow-md">
        <span className="text-slate-300 font-bold uppercase text-[10px] tracking-wider shrink-0 flex items-center gap-1">
          <Eye className="w-3.5 h-3.5 text-neon-cyan" /> 3D Objects:
        </span>
        <button
          onClick={() => handleSelect3DObject({ id: 'station_solar', name: 'Solar PV Station', type: 'solar' })}
          className={`px-2.5 py-1 rounded-lg font-mono font-bold shrink-0 transition-all flex items-center gap-1.5 ${
            selected3DNode?.id === 'station_solar'
              ? 'bg-amber-400 text-navy-950 shadow-glow-amber'
              : 'bg-navy-900 text-amber-300 hover:bg-navy-850 border border-amber-500/30'
          }`}
        >
          <Sun className="w-3 h-3" />
          <span>Solar Station (4.52kW)</span>
        </button>
        <button
          onClick={() => handleSelect3DObject({ id: 'station_wind', name: 'Wind Turbine Farm', type: 'wind' })}
          className={`px-2.5 py-1 rounded-lg font-mono font-bold shrink-0 transition-all flex items-center gap-1.5 ${
            selected3DNode?.id === 'station_wind'
              ? 'bg-emerald-glow text-navy-950 shadow-glow-emerald'
              : 'bg-navy-900 text-emerald-glow hover:bg-navy-850 border border-emerald-500/30'
          }`}
        >
          <Wind className="w-3 h-3" />
          <span>Wind Turbines (2.40kW)</span>
        </button>
        <button
          onClick={() => handleSelect3DObject({ id: 'station_grid', name: 'HV Grid Pylon', type: 'grid' })}
          className={`px-2.5 py-1 rounded-lg font-mono font-bold shrink-0 transition-all flex items-center gap-1.5 ${
            selected3DNode?.id === 'station_grid'
              ? 'bg-rose-400 text-navy-950'
              : 'bg-navy-900 text-rose-300 hover:bg-navy-850 border border-rose-500/30'
          }`}
        >
          <Zap className="w-3 h-3" />
          <span>HV Grid Pylon</span>
        </button>
        <button
          onClick={() => handleSelect3DObject({ id: 'station_hub', name: 'Central Energy Hub', type: 'hub' })}
          className={`px-2.5 py-1 rounded-lg font-mono font-bold shrink-0 transition-all flex items-center gap-1.5 ${
            selected3DNode?.id === 'station_hub'
              ? 'bg-neon-cyan text-navy-950 shadow-glow-cyan'
              : 'bg-navy-900 text-neon-cyan hover:bg-navy-850 border border-cyan-500/30'
          }`}
        >
          <Activity className="w-3 h-3" />
          <span>Central Substation Hub</span>
        </button>
        {nodes.map(n => (
          <button
            key={n.node_id}
            onClick={() => handleSelect3DObject({ id: n.node_id, name: n.home_name, type: 'smarthome', nodeData: n })}
            className={`px-2.5 py-1 rounded-lg font-mono font-bold shrink-0 transition-all flex items-center gap-1.5 ${
              selected3DNode?.id === n.node_id
                ? 'bg-emerald-glow text-navy-950 shadow-glow-emerald'
                : 'bg-navy-900 text-slate-200 hover:bg-navy-850 border border-slate-700'
            }`}
          >
            <span>🏡 {n.home_name.split(' ')[0]} {n.home_name.split(' ')[1] || ''}</span>
            <span className="text-[9px] text-emerald-400">({n.status})</span>
          </button>
        ))}
      </div>

      {/* 3. LEFT TRANSLUCENT TELEMETRY HUD (MINI GAUGES & PROFILE) */}
      <div className="relative z-20 m-3 w-72 glass-card p-4 rounded-2xl border border-slate-border/80 backdrop-blur-xl shadow-glass hidden lg:flex flex-col gap-3 pointer-events-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-neon-cyan" /> Generation HUD
          </span>
          <span className="text-[10px] text-emerald-300 font-mono">Synced</span>
        </div>

        {/* Live Energy Mix Rows */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between p-2 rounded-xl bg-navy-900/80 border border-slate-800">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Sun className="w-3.5 h-3.5 text-amber-400" /> Solar PV
            </span>
            <span className="font-mono font-bold text-white">
              {currentEnergy?.solar_pct ?? 98}% (4.52 kW)
            </span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-xl bg-navy-900/80 border border-slate-800">
            <span className="flex items-center gap-1.5 text-neon-cyan">
              <Wind className="w-3.5 h-3.5 text-neon-cyan" /> Wind Turbines
            </span>
            <span className="font-mono font-bold text-white">
              {currentEnergy?.wind_pct ?? 24}% (2.40 kW)
            </span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-xl bg-navy-900/80 border border-slate-800">
            <span className="flex items-center gap-1.5 text-rose-300">
              <Zap className="w-3.5 h-3.5 text-rose-400" /> Fossil Peaker
            </span>
            <span className="font-mono font-bold text-slate-300">
              {currentEnergy?.fossil_pct ?? 2}% (Minimal)
            </span>
          </div>
        </div>

        {/* Mini 24h Area Chart */}
        <div className="pt-2">
          <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">
            24h Diurnal Curve
          </div>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={energyHistory} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="hudSolar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D68F" stopOpacity={0.7} />
                    <stop offset="95%" stopColor="#00D68F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" hide />
                <YAxis hide domain={[0, 100]} />
                <Area type="monotone" dataKey="solar" stroke="#00D68F" strokeWidth={1.5} fill="url(#hudSolar)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 text-center pt-2 border-t border-slate-800">
          Click any 3D Station or Smart Home to inspect
        </div>
      </div>

      {/* 4. RIGHT CONTEXTUAL OBJECT INSPECTOR (GLIDES IN ON CLICK) */}
      {selected3DNode && (
        <div className="absolute top-20 right-3 z-30 w-80 sm:w-96 glass-card p-5 rounded-2xl border border-emerald-500/40 backdrop-blur-2xl shadow-2xl animate-in slide-in-from-right-10 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-3">
            <div>
              <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider block">
                {selected3DNode.type === 'smarthome' ? 'Residential Node Inspector' : 'Grid Station Inspector'}
              </span>
              <h3 className="font-extrabold text-sm text-white">{selected3DNode.name}</h3>
            </div>
            <button
              onClick={() => setSelected3DNode(null)}
              className="text-slate-400 hover:text-white p-1 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* If Smart Home Node */}
          {selected3DNode.type === 'smarthome' && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-navy-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Hardware Appliance</span>
                <span className="font-semibold text-slate-200">{selected3DNode.deviceType}</span>
              </div>

              {/* Physical Devices Telemetry */}
              {nodeDeviceData?.real_world_devices && (
                <div className="space-y-2">
                  <div className="p-2 rounded-lg bg-navy-850 border border-amber-500/30">
                    <div className="flex justify-between text-amber-300 font-semibold mb-0.5">
                      <span>Solar Inverter (Enphase/SMA):</span>
                      <span className="font-mono">{nodeDeviceData.real_world_devices.solar_inverter?.ac_output_kw} kW</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      DC: {nodeDeviceData.real_world_devices.solar_inverter?.dc_voltage_v}V • Efficiency: {nodeDeviceData.real_world_devices.solar_inverter?.efficiency_pct}%
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-navy-850 border border-emerald-500/30">
                    <div className="flex justify-between text-emerald-glow font-semibold mb-0.5">
                      <span>Tesla Powerwall (BESS):</span>
                      <span className="font-mono">{nodeDeviceData.real_world_devices.battery_storage?.soc_pct}% SoC</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Health: {nodeDeviceData.real_world_devices.battery_storage?.cell_health_pct}% • {nodeDeviceData.real_world_devices.battery_storage?.operating_mode}
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-navy-850 border border-cyan-500/30">
                    <div className="flex justify-between text-neon-cyan font-semibold mb-0.5">
                      <span>EV Wallbox Charger:</span>
                      <span className="font-mono">{nodeDeviceData.real_world_devices.ev_charger?.charging_power_kw} kW</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {nodeDeviceData.real_world_devices.ev_charger?.connected_vehicle} ({nodeDeviceData.real_world_devices.ev_charger?.ev_battery_soc_pct}%)
                    </div>
                  </div>

                  {/* Quick Device Actions from 3D SCADA */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await api.controlNodeDevice(selected3DNode.id, 'battery_storage', { operating_mode: 'Clean Compute Priority' });
                          addToast(`${selected3DNode.name}: Battery set to Clean Compute Priority`, 'success');
                          const devs = await api.getNodeDevices(selected3DNode.id);
                          setNodeDeviceData(devs);
                        } catch (e) {
                          addToast('Failed to switch battery mode', 'error');
                        }
                      }}
                      className="flex-1 py-1 px-1.5 rounded-lg bg-navy-900 hover:bg-emerald-500/20 text-emerald-glow border border-emerald-500/30 text-[10px] font-semibold text-center transition-all"
                    >
                      ⚡ Reserve BESS for AI
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate && onNavigate('smarthomes')}
                      className="py-1 px-2 rounded-lg bg-navy-900 hover:bg-cyan-500/20 text-neon-cyan border border-cyan-500/30 text-[10px] font-semibold text-center transition-all"
                    >
                      Manage All Devices ➔
                    </button>
                  </div>
                </div>
              )}

              {/* Action Button: Execute real AI task directly to this home */}
              <button
                onClick={() => handleExecuteOnHome(selected3DNode.id)}
                disabled={isComputing}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-navy-950 font-bold text-xs shadow-glow-emerald transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Execute Real AI Task on {selected3DNode.name.split(' ')[0]}</span>
              </button>
            </div>
          )}

          {/* If Solar Station */}
          {selected3DNode.type === 'solar' && (
            <div className="space-y-3">
              <p className="text-slate-300 text-[11px] leading-relaxed">
                6 industrial photovoltaic solar panel arrays tilted at 32° toward sunlight. DC energy inverted to AC and routed via high-voltage conduit to Central Hub.
              </p>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Total Solar Output</span>
                  <span className="font-bold text-amber-300">4.52 kW</span>
                </div>
                <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Irradiance</span>
                  <span className="font-bold text-white">850 W/m²</span>
                </div>
              </div>
            </div>
          )}

          {/* If Wind Station */}
          {selected3DNode.type === 'wind' && (
            <div className="space-y-3">
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Elevated coastal wind ridge featuring 3 industrial wind turbines with rotating aerodynamic blades generating clean power during low-solar and nighttime periods.
              </p>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Wind Generation</span>
                  <span className="font-bold text-emerald-glow">2.40 kW</span>
                </div>
                <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Wind Velocity</span>
                  <span className="font-bold text-white">12.4 m/s</span>
                </div>
              </div>
            </div>
          )}

          {/* If Grid Station */}
          {selected3DNode.type === 'grid' && (
            <div className="space-y-3">
              <p className="text-slate-300 text-[11px] leading-relaxed">
                High-voltage steel lattice transmission pylon with ceramic disc insulators and step-down substation transformer feeding supplemental regional power.
              </p>
              <div className="p-2 rounded-lg bg-navy-900 border border-slate-800 font-mono text-xs">
                <span className="text-slate-400 block text-[10px]">Grid Carbon Intensity</span>
                <span className="text-rose-400 font-bold">{currentEnergy?.carbon_intensity ?? 125} g CO₂e/kWh</span>
              </div>
            </div>
          )}

          {/* If Central Hub */}
          {selected3DNode.type === 'hub' && (
            <div className="space-y-3">
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Futuristic SCADA Energy Distribution Substation. Houses the glowing plasma energy core that dynamically routes clean megawatts to smart homes running deferrable compute batches.
              </p>
              <div className="p-2.5 rounded-lg bg-navy-900 border border-cyan-500/40 text-cyan-300 font-mono">
                Status: Dynamic Dispatching Active
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. BOTTOM SCADA P2P TICKER & WORKSPACE DOCK */}
      <div className="relative z-20 m-3 p-3 rounded-2xl glass-card border border-slate-border/80 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* P2P Gossip Live Stream */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40 shrink-0 flex items-center gap-1">
            <Radio className="w-3 h-3 animate-ping" /> P2P GOSSIP
          </span>
          <div className="text-slate-300 text-[11px] truncate font-mono">
            {gossipLogs[0]?.message || 'HOME001 Enphase Solar: 4.52 kW active | Powerwall: 86.5% SoC'}
          </div>
        </div>

        {/* Quick Drawer Link Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('tasks')}
            className="px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            Tasks Workbench
          </button>
          <button
            onClick={() => onNavigate('scheduler')}
            className="px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-emerald-glow text-xs font-semibold border border-emerald-500/40 transition-colors"
          >
            Scheduler Weights
          </button>
          <button
            onClick={() => onNavigate('blockchain')}
            className="px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-neon-cyan text-xs font-semibold border border-neon-cyan/40 transition-colors"
          >
            Blockchain Ledger
          </button>
          <button
            onClick={() => onNavigate('settings')}
            className="px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-amber-300 text-xs font-semibold border border-amber-500/40 transition-colors"
          >
            Supabase Storage
          </button>
        </div>
      </div>

      {/* Execution Result Modal (shows real Pillow before/after images) */}
      {showResultModal && lastExecResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-2xl w-full p-6 border border-emerald-500/50 animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-glow" /> Real Computing Execution Result
              </span>
              <button
                onClick={() => setShowResultModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Before / After Images */}
            {lastExecResult.input_image_url && lastExecResult.output_image_url && (
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-navy-900 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1">Raw Rooftop Solar Panels</span>
                  <img src={lastExecResult.input_image_url} alt="Raw" className="rounded aspect-video object-cover w-full" />
                </div>
                <div className="p-2.5 rounded-xl bg-navy-900 border border-emerald-500/40 text-center shadow-glow-emerald">
                  <span className="text-[10px] text-emerald-glow font-semibold block mb-1">Processed Edge Detection</span>
                  <img src={lastExecResult.output_image_url} alt="Edge" className="rounded aspect-video object-cover w-full" />
                </div>
              </div>
            )}

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center font-mono mb-3">
              <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Execution Time</span>
                <span className="font-bold text-white">{lastExecResult.actual_execution_time_sec}s</span>
              </div>
              <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">CO₂ Avoided</span>
                <span className="font-bold text-emerald-glow">{lastExecResult.carbon_analytics?.avoided_carbon_kg ?? '0.035'} kg</span>
              </div>
              <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-sans">Supabase Storage</span>
                <span className="font-bold text-neon-cyan">task-outputs</span>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowResultModal(false)}
                className="px-5 py-1.5 rounded-xl bg-emerald-glow text-navy-950 font-bold hover:bg-emerald-400 shadow-glow-emerald"
              >
                Close & Return to 3D World
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
