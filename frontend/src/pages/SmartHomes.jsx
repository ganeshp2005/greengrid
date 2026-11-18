import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Home, Cpu, Plus, Power, Activity, Server, 
  BatteryCharging, Sun, Zap, Shield, CheckCircle2, AlertTriangle, X,
  Sliders, Thermometer, Check, RefreshCw, Radio
} from 'lucide-react';

export const SmartHomes = () => {
  const { addToast } = useToast();
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedNodeForDevices, setSelectedNodeForDevices] = useState(null);

  // New Node Form State
  const [homeName, setHomeName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [deviceType, setDeviceType] = useState('Mini-PC Home Server');
  const [cpuCapacity, setCpuCapacity] = useState(80);
  const [totalRam, setTotalRam] = useState(16);
  const [availRam, setAvailRam] = useState(12);
  const [powerKw, setPowerKw] = useState(0.15);
  const [solarKw, setSolarKw] = useState(4.5);
  const [batteryKwh, setBatteryKwh] = useState(8.0);
  const [location, setLocation] = useState('Zone 3 (Suburban Solar)');

  const fetchNodes = async () => {
    try {
      const data = await api.getNodes();
      setNodes(data);
    } catch (err) {
      console.error(err);
      addToast('Failed to load smart home nodes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNodes();
    const interval = setInterval(fetchNodes, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleStatus = async (nodeId, currentStatus) => {
    const nextStatus = currentStatus === 'Available' ? 'Busy' : currentStatus === 'Busy' ? 'Offline' : 'Available';
    try {
      await api.updateNodeStatus(nodeId, nextStatus);
      addToast(`Node ${nodeId} status updated to ${nextStatus}`, 'info', 'Status Updated');
      fetchNodes();
    } catch (err) {
      addToast('Failed to update node status', 'error');
    }
  };

  const handleAddNode = async (e) => {
    e.preventDefault();
    if (!homeName || !ownerName) {
      addToast('Please provide Home and Owner names', 'warning');
      return;
    }

    try {
      await api.createNode({
        home_name: homeName,
        owner_name: ownerName,
        location,
        device_type: deviceType,
        cpu_capacity_pct: parseFloat(cpuCapacity),
        total_memory_gb: parseFloat(totalRam),
        available_memory_gb: parseFloat(availRam),
        computing_power_kw: parseFloat(powerKw),
        solar_capacity_kw: parseFloat(solarKw),
        battery_storage_kwh: parseFloat(batteryKwh)
      });
      addToast(`Smart Home node "${homeName}" registered & added to P2P network!`, 'success', 'Node Registered');
      setShowAddModal(false);
      // Reset form
      setHomeName('');
      setOwnerName('');
      fetchNodes();
    } catch (err) {
      addToast(err.message || 'Failed to register node', 'error');
    }
  };

  const handleControlDevice = async (nodeId, deviceType, settings, label) => {
    try {
      addToast(`Sending command to ${label || deviceType}...`, 'info', 'Device Control');
      const res = await api.controlNodeDevice(nodeId, deviceType, settings);
      addToast(`${label || deviceType} settings updated!`, 'success', 'Control Acknowledged');
      
      // Update modal state immediately
      setSelectedNodeForDevices(prev => {
        if (!prev || prev.node_id !== nodeId) return prev;
        return {
          ...prev,
          real_world_devices: res.all_devices
        };
      });
      fetchNodes();
    } catch (err) {
      addToast(err.message || 'Failed to update smart device', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-slate-border">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Home className="w-6 h-6 text-emerald-glow" /> Smart Home Computing Nodes
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Decentralized network of residential compute resources (Raspberry Pis, Mini-PCs, and Eco-Workstations).
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-neon-green text-navy-950 font-bold text-xs shadow-glow-emerald transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Smart Home</span>
        </button>
      </div>

      {/* Grid of Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {nodes.map((node) => {
          const isAvail = node.status === 'Available';
          const isBusy = node.status === 'Busy';
          const isOffline = node.status === 'Offline';

          return (
            <div
              key={node.node_id}
              className={`glass-card p-5 rounded-2xl border transition-all duration-300 relative ${
                isAvail ? 'border-emerald-500/30 shadow-glass' : isBusy ? 'border-amber-500/30' : 'border-slate-800 opacity-80'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-navy-850 border border-slate-700 flex items-center justify-center text-emerald-glow font-bold font-mono">
                    {node.node_id}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      {node.home_name}
                    </h3>
                    <div className="text-xs text-slate-400">
                      Owner: {node.owner_name} • <span className="text-slate-300">{node.location}</span>
                    </div>
                  </div>
                </div>

                {/* Status Badge & Toggle Button */}
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                    isAvail ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                    isBusy ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                    'bg-slate-700 text-slate-400'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isAvail ? 'bg-emerald-glow animate-ping' : isBusy ? 'bg-amber-400' : 'bg-slate-500'}`} />
                    {node.status}
                  </span>

                  <button
                    onClick={() => handleToggleStatus(node.node_id, node.status)}
                    title="Toggle Node State (Available -> Busy -> Offline)"
                    className="p-1.5 rounded-lg bg-navy-850 hover:bg-navy-800 text-slate-400 hover:text-white border border-slate-700 transition-colors"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Hardware & Energy Specs */}
              <div className="grid grid-cols-2 gap-3 mb-4 p-3 rounded-xl bg-navy-850/80 border border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Compute Hardware</span>
                  <span className="font-semibold text-slate-200">{node.device_type}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Power Consumption</span>
                  <span className="font-semibold text-neon-cyan">{node.computing_power_kw} kW</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Rooftop Solar PV</span>
                  <span className="font-semibold text-amber-300">{node.solar_capacity_kw} kW Peak</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Battery Storage</span>
                  <span className="font-semibold text-emerald-300">{node.battery_storage_kwh} kWh</span>
                </div>
              </div>

              {/* Telemetry Progress Bars */}
              <div className="space-y-3 pt-1">
                {/* CPU Utilization */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">CPU Usage / Capacity</span>
                    <span className="font-mono font-bold text-slate-200">{node.cpu_usage_pct}% / {node.cpu_capacity_pct}% max</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-navy-950 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        node.cpu_usage_pct > 80 ? 'bg-amber-400' : 'bg-emerald-glow'
                      }`}
                      style={{ width: `${Math.min(100, (node.cpu_usage_pct / node.cpu_capacity_pct) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* RAM Allocation */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Available Memory</span>
                    <span className="font-mono font-bold text-slate-200">
                      {node.available_memory_gb} GB free of {node.total_memory_gb} GB
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-navy-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-neon-cyan transition-all duration-500"
                      style={{ width: `${Math.min(100, ((node.total_memory_gb - node.available_memory_gb) / node.total_memory_gb) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Card Footer: Reputation & Points */}
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedNodeForDevices(node)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-glow font-semibold text-[11px] border border-emerald-500/40 shadow-glow-emerald transition-all hover:scale-105"
                >
                  <Sliders className="w-3.5 h-3.5 text-emerald-glow" />
                  <span>Control & Inspect Smart Devices</span>
                </button>

                <div className="flex items-center gap-3">
                  <span className="text-slate-400 text-[11px]">{node.total_tasks_completed} tasks completed</span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold font-mono">
                    ★ {node.green_points} pts
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-World Physical Appliances & Devices Interactive Control Center Modal */}
      {selectedNodeForDevices && selectedNodeForDevices.real_world_devices && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-2xl w-full p-6 border border-emerald-500/40 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-border mb-4">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-emerald-glow" /> Smart Home Device Connectivity & Control
                </h3>
                <p className="text-xs text-slate-400">
                  Interactive real-world telemetry & dispatch controls for <strong className="text-white">{selectedNodeForDevices.home_name}</strong> ({selectedNodeForDevices.node_id})
                </p>
              </div>
              <button
                onClick={() => setSelectedNodeForDevices(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* 1. Solar Inverter Control */}
              <div className="p-4 rounded-xl bg-navy-850/90 border border-amber-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sun className="w-4 h-4 text-amber-400" /> Solar PV Inverter
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300">
                    {selectedNodeForDevices.real_world_devices.solar_inverter?.status || 'Active'}
                  </span>
                </div>
                <div className="font-semibold text-slate-200 mb-2">
                  {selectedNodeForDevices.real_world_devices.solar_inverter?.name}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono mb-3">
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">DC Voltage</span>
                    <span className="font-bold text-white">{selectedNodeForDevices.real_world_devices.solar_inverter?.dc_voltage_v} V</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">DC Current</span>
                    <span className="font-bold text-white">{selectedNodeForDevices.real_world_devices.solar_inverter?.dc_current_a} A</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">AC Output</span>
                    <span className="font-bold text-emerald-glow">{selectedNodeForDevices.real_world_devices.solar_inverter?.ac_output_kw} kW</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Efficiency / Temp</span>
                    <span className="font-bold text-cyan-300">{selectedNodeForDevices.real_world_devices.solar_inverter?.efficiency_pct}% ({selectedNodeForDevices.real_world_devices.solar_inverter?.inverter_temp_c}°C)</span>
                  </div>
                </div>

                {/* Control Options for Inverter */}
                <div className="pt-2.5 border-t border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1.5">
                    Grid Export & Curtailment Mode:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'Generating (Peak Solar)', label: 'Normal Grid Export' },
                      { id: 'Zero-Export (Local Compute First)', label: 'Zero-Export (Local Compute Priority)' },
                      { id: 'Curtailed (Grid Emergency)', label: 'Curtailed (Emergency Cap)' }
                    ].map(opt => {
                      const isActive = selectedNodeForDevices.real_world_devices.solar_inverter?.status === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleControlDevice(selectedNodeForDevices.node_id, 'solar_inverter', { status: opt.id }, 'Inverter Mode')}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                            isActive
                              ? 'bg-amber-400 text-navy-950 shadow-glow-amber'
                              : 'bg-navy-900 text-slate-300 hover:bg-navy-800 border border-slate-800'
                          }`}
                        >
                          {isActive && <Check className="w-3 h-3 inline mr-1" />}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 2. Battery Storage System (BESS) Control */}
              <div className="p-4 rounded-xl bg-navy-850/90 border border-emerald-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-emerald-glow flex items-center gap-1.5">
                    <BatteryCharging className="w-4 h-4 text-emerald-400" /> Residential Battery Storage (BESS)
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300">
                    {selectedNodeForDevices.real_world_devices.battery_storage?.operating_mode || 'Standby'}
                  </span>
                </div>
                <div className="font-semibold text-slate-200 mb-2">
                  {selectedNodeForDevices.real_world_devices.battery_storage?.name}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono mb-3">
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">State of Charge</span>
                    <span className="font-bold text-emerald-glow">{selectedNodeForDevices.real_world_devices.battery_storage?.soc_pct}%</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Capacity</span>
                    <span className="font-bold text-white">{selectedNodeForDevices.real_world_devices.battery_storage?.capacity_kwh} kWh</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Power Flow</span>
                    <span className="font-bold text-amber-300">{selectedNodeForDevices.real_world_devices.battery_storage?.current_flow_kw} kW</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Cell Health / Temp</span>
                    <span className="font-bold text-slate-200">{selectedNodeForDevices.real_world_devices.battery_storage?.cell_health_pct}% ({selectedNodeForDevices.real_world_devices.battery_storage?.temperature_c}°C)</span>
                  </div>
                </div>

                {/* Control Options for Battery */}
                <div className="pt-2.5 border-t border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1.5">
                    Storage Dispatch Mode:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'Clean Compute Priority', label: 'Clean Compute Priority (-0.8kW)' },
                      { id: 'Self-Powered (Zero Grid Draw)', label: 'Self-Powered (Solar Backup)' },
                      { id: 'Storm Backup (100% Reserve)', label: 'Storm Backup (+3.3kW Fast)' },
                      { id: 'Time-Based Control', label: 'Time-Based Tariff Arbitrage' }
                    ].map(opt => {
                      const isActive = selectedNodeForDevices.real_world_devices.battery_storage?.operating_mode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleControlDevice(selectedNodeForDevices.node_id, 'battery_storage', { operating_mode: opt.id }, 'Battery Mode')}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                            isActive
                              ? 'bg-emerald-glow text-navy-950 shadow-glow-emerald'
                              : 'bg-navy-900 text-slate-300 hover:bg-navy-800 border border-slate-800'
                          }`}
                        >
                          {isActive && <Check className="w-3 h-3 inline mr-1" />}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3. Smart EV Wallbox Charger Control */}
              <div className="p-4 rounded-xl bg-navy-850/90 border border-cyan-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-neon-cyan flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-neon-cyan" /> Bidirectional Smart EV Charger
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300">
                    {selectedNodeForDevices.real_world_devices.ev_charger?.smart_profile}
                  </span>
                </div>
                <div className="font-semibold text-slate-200 mb-2">
                  {selectedNodeForDevices.real_world_devices.ev_charger?.name} • <span className="text-cyan-300">{selectedNodeForDevices.real_world_devices.ev_charger?.connected_vehicle}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mb-3">
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">EV Battery SoC</span>
                    <span className="font-bold text-emerald-glow">{selectedNodeForDevices.real_world_devices.ev_charger?.ev_battery_soc_pct}%</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Charging Output</span>
                    <span className="font-bold text-white">{selectedNodeForDevices.real_world_devices.ev_charger?.charging_power_kw} kW</span>
                  </div>
                </div>

                {/* Control Options for EV Charger */}
                <div className="pt-2.5 border-t border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1.5">
                    EV Charging & V2H Profile:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'Solar Surplus Charging Only', label: 'Solar Surplus Only (0% Grid)' },
                      { id: 'Fast Charge (Grid + PV)', label: 'Fast Charge 9.6kW (Rapid)' },
                      { id: 'Vehicle-to-Home (V2H Discharge)', label: 'V2H Discharge (-3.2kW to Home)' },
                      { id: 'Off-Peak Scheduled', label: 'Off-Peak Scheduled (Overnight)' }
                    ].map(opt => {
                      const isActive = selectedNodeForDevices.real_world_devices.ev_charger?.smart_profile === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleControlDevice(selectedNodeForDevices.node_id, 'ev_charger', { smart_profile: opt.id }, 'EV Charger Profile')}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                            isActive
                              ? 'bg-neon-cyan text-navy-950 shadow-glow-cyan'
                              : 'bg-navy-900 text-slate-300 hover:bg-navy-800 border border-slate-800'
                          }`}
                        >
                          {isActive && <Check className="w-3 h-3 inline mr-1" />}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Computing Appliance Hardware Control */}
              <div className="p-4 rounded-xl bg-navy-850/90 border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-emerald-glow" /> Physical Computing Server Appliance
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-700 text-slate-300">
                    TDP: {selectedNodeForDevices.real_world_devices.compute_appliance?.tdp_watts}W
                  </span>
                </div>
                <div className="font-semibold text-slate-200 mb-2">
                  {selectedNodeForDevices.real_world_devices.compute_appliance?.name}
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono mb-3">
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">CPU Cores / Clock</span>
                    <span className="font-bold text-white">{selectedNodeForDevices.real_world_devices.compute_appliance?.cpu_cores} Cores @ {selectedNodeForDevices.real_world_devices.compute_appliance?.clock_ghz} GHz</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Core Temperature</span>
                    <span className="font-bold text-amber-300">{selectedNodeForDevices.real_world_devices.compute_appliance?.cpu_temperature_c}°C</span>
                  </div>
                  <div className="p-2 rounded-lg bg-navy-900 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Cooling Fan</span>
                    <span className="font-bold text-slate-200">{selectedNodeForDevices.real_world_devices.compute_appliance?.fan_rpm} RPM</span>
                  </div>
                </div>

                {/* Control Options for Computing Appliance */}
                <div className="pt-2.5 border-t border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1.5">
                    Compute Performance & Power Profile:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'Eco-Green', label: 'Eco-Green (1.8 GHz / 35W)' },
                      { id: 'Balanced', label: 'Balanced Dynamic (3.2 GHz / 65W)' },
                      { id: 'Turbo Max', label: 'Turbo Max (4.8 GHz / 105W - Solar Surge)' }
                    ].map(opt => {
                      const currentMode = selectedNodeForDevices.real_world_devices.compute_appliance?.mode || 'Balanced';
                      const isActive = currentMode.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleControlDevice(selectedNodeForDevices.node_id, 'compute_appliance', { mode: opt.id }, 'Compute Mode')}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                            isActive
                              ? 'bg-emerald-glow text-navy-950 shadow-glow-emerald'
                              : 'bg-navy-900 text-slate-300 hover:bg-navy-800 border border-slate-800'
                          }`}
                        >
                          {isActive && <Check className="w-3 h-3 inline mr-1" />}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 5. Smart Heat Pump / HVAC Control */}
              <div className="p-4 rounded-xl bg-navy-850/90 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-neon-cyan" /> Smart Inverter Heat Pump / HVAC
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-navy-900 text-neon-cyan border border-slate-700">
                    {selectedNodeForDevices.real_world_devices.hvac_heat_pump?.power_draw_kw ?? 0.6} kW
                  </span>
                </div>
                <div className="font-semibold text-slate-300 mb-2">
                  {selectedNodeForDevices.real_world_devices.hvac_heat_pump?.name}
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-navy-900 border border-slate-800 mb-2">
                  <span className="text-slate-400">Indoor Temperature: <strong className="text-white">{selectedNodeForDevices.real_world_devices.hvac_heat_pump?.indoor_temp_c}°C</strong></span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Target:</span>
                    {[20, 21, 22, 23, 24].map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleControlDevice(selectedNodeForDevices.node_id, 'hvac_heat_pump', { target_temp_c: t }, 'Target Temperature')}
                        className={`w-7 h-7 rounded-lg text-[11px] font-bold ${
                          selectedNodeForDevices.real_world_devices.hvac_heat_pump?.target_temp_c === t
                            ? 'bg-neon-cyan text-navy-950 font-black'
                            : 'bg-navy-950 text-slate-400 hover:text-white'
                        }`}
                      >
                        {t}°
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedNodeForDevices(null)}
                className="px-5 py-2 rounded-xl bg-emerald-glow text-navy-950 font-bold hover:bg-emerald-400 shadow-glow-emerald transition-all"
              >
                Close Control Center
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Smart Home Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-lg w-full p-6 border border-emerald-500/40 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-border mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Server className="w-5 h-5 text-emerald-glow" /> Register Smart-Home Node
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddNode} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Smart Home Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Home E (Sunset Eco-Hub)"
                    value={homeName}
                    onChange={(e) => setHomeName(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-glow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Home Owner Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-glow focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Compute Hardware Device</label>
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                >
                  <option value="Raspberry Pi 5 Octa-Cluster">Raspberry Pi 5 Octa-Cluster (Low power edge node)</option>
                  <option value="Mini-PC Home Server">Intel / AMD Mini-PC Home Server (Compact residential host)</option>
                  <option value="AMD Ryzen Eco-Workstation">Workstation PC (High throughput compute host)</option>
                  <option value="Apple Silicon Mac Mini Home Hub">Apple Silicon Mac Mini (High performance per watt)</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Total RAM (GB)</label>
                  <input
                    type="number"
                    min="2"
                    max="64"
                    value={totalRam}
                    onChange={(e) => setTotalRam(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Available RAM (GB)</label>
                  <input
                    type="number"
                    min="1"
                    max="64"
                    value={availRam}
                    onChange={(e) => setAvailRam(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Power Draw (kW)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.05"
                    max="1.5"
                    value={powerKw}
                    onChange={(e) => setPowerKw(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Rooftop Solar (kW)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={solarKw}
                    onChange={(e) => setSolarKw(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Battery Storage (kWh)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={batteryKwh}
                    onChange={(e) => setBatteryKwh(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-navy-950 font-bold shadow-glow-emerald"
                >
                  Join Decentralized Network
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
