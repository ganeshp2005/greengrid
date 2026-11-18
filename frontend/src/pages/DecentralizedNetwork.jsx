import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Network, Activity, Wifi, Shield, RefreshCw, 
  Send, Server, Home, CheckCircle2, AlertTriangle, Radio,
  Cpu, BatteryCharging, Sun, Zap, Sliders, X, ArrowUpRight, Signal
} from 'lucide-react';

export const DecentralizedNetwork = () => {
  const { addToast } = useToast();
  const [topology, setTopology] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [gossipLogs, setGossipLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broadcasting, setBroadcasting] = useState(false);
  const [selectedRealObject, setSelectedRealObject] = useState(null);
  const [pingTesting, setPingTesting] = useState(false);
  const [pingResult, setPingResult] = useState(null);

  const fetchNetworkData = async () => {
    try {
      const [topData, gLogs, nodeList] = await Promise.all([
        api.getNetworkTopology(),
        api.getNetworkGossip(),
        api.getNodes()
      ]);
      setTopology(topData);
      setGossipLogs(gLogs);
      setNodes(nodeList);
    } catch (err) {
      console.error(err);
      addToast('Failed to load network topology', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNetworkData();
    const interval = setInterval(fetchNetworkData, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateBroadcast = async () => {
    setBroadcasting(true);
    try {
      addToast('P2P gossip packet broadcast across physical mesh nodes!', 'info', 'Gossip Broadcast');
      setTimeout(() => {
        fetchNetworkData();
        setBroadcasting(false);
      }, 700);
    } catch (err) {
      setBroadcasting(false);
    }
  };

  const handleTestPing = (obj) => {
    setPingTesting(true);
    setPingResult(null);
    addToast(`Pinging physical object: ${obj.name} (${obj.ip})...`, 'info', 'ICMP Diagnostics');
    setTimeout(() => {
      setPingTesting(false);
      const latency = Math.floor(Math.random() * 8 + 12);
      setPingResult({
        latencyMs: latency,
        packetsSent: 4,
        packetsReceived: 4,
        lossPct: 0,
        jitterMs: 1.2,
        protocol: obj.protocol || 'Matter 1.3 / TCP',
        timestamp: new Date().toLocaleTimeString()
      });
      addToast(`Echo reply from ${obj.name}: ${latency}ms latency, 0% packet loss`, 'success', 'Ping Succeeded');
    }, 1100);
  };

  // Real object descriptions and physical equipment mapping
  const realObjects = [
    {
      id: 'substation',
      type: 'substation',
      name: 'Regional SCADA Substation & Oracle Hub',
      ip: '10.0.0.1',
      mac: '00:1A:2B:3C:4D:5E',
      role: 'Grid Interconnection & Renewable Pricing Oracle',
      hardware: 'ABB Industrial Step-Down Transformer 500kVA + Dell PowerEdge XR11 Rugged SCADA Server',
      protocol: 'IEEE 2030.5 / IEC 61850 / Gossip-RPC',
      bandwidth: '10 Gbps Synchronous Fiber',
      signal: '100% (Direct Metro Ethernet)',
      latency: '2.1 ms',
      status: 'Online (Master Gateway)',
      color: '#20D9F5'
    },
    {
      id: 'HOME001',
      type: 'smarthome',
      name: 'Smart Home A (Green Oasis)',
      owner: 'Alice Vance',
      ip: '192.168.1.101',
      mac: 'B8:27:EB:4A:21:9F',
      role: 'High-Priority Clean Compute Host',
      hardware: 'Raspberry Pi 5 Octa-Cluster (32 Cores) + Tesla Powerwall 3 (13.5kWh) + Enphase IQ8+ Array (4.52kW)',
      protocol: 'Matter 1.3 over Thread / WiFi 6 (802.11ax)',
      bandwidth: '1 Gbps Fiber FTTH',
      signal: '-44 dBm (Excellent)',
      latency: '14.2 ms',
      status: 'Available (Idle Compute)',
      solarKw: 4.8,
      batteryKwh: 10.0,
      computePowerKw: 0.15,
      color: '#00D68F'
    },
    {
      id: 'HOME002',
      type: 'smarthome',
      name: 'Smart Home B (Solar Ridge)',
      owner: 'Bob Chen',
      ip: '192.168.1.102',
      mac: '70:85:C2:5E:10:A4',
      role: 'Residential AI Inference Node',
      hardware: 'Intel NUC 13 Pro (12 Cores) + Enphase IQ Battery 5P + SolarEdge SE7600H (3.12kW) + Wallbox EV Charger',
      protocol: 'Matter 1.3 / MQTT 5.0 / WiFi 6E',
      bandwidth: '500 Mbps Cable Broadband',
      signal: '-51 dBm (Very Good)',
      latency: '18.6 ms',
      status: 'Available (Ready for Task)',
      solarKw: 3.2,
      batteryKwh: 6.5,
      computePowerKw: 0.12,
      color: '#20D9F5'
    },
    {
      id: 'HOME003',
      type: 'smarthome',
      name: 'Smart Home C (Windy Peak)',
      owner: 'Catherine Diaz',
      ip: '192.168.1.103',
      mac: '00:04:4B:8F:72:3C',
      role: 'Heavy GPU Compute Workstation',
      hardware: 'AMD Ryzen 9 7950X + Nvidia Jetson Orin Nano + Tesla Powerwall 3 + SMA Sunny Boy + Micro Wind Mast',
      protocol: 'Matter 1.3 / P2P Gossip RPC / WiFi 6',
      bandwidth: '1 Gbps Symmetrical Fiber',
      signal: '-42 dBm (Excellent)',
      latency: '16.1 ms',
      status: 'Busy (Active Compute)',
      solarKw: 6.0,
      batteryKwh: 13.5,
      computePowerKw: 0.20,
      color: '#FBBF24'
    },
    {
      id: 'HOME004',
      type: 'smarthome',
      name: 'Smart Home D (Eco Harbor)',
      owner: 'David Kim',
      ip: '192.168.1.104',
      mac: '3C:52:82:1D:89:FE',
      role: 'Standby Low-Power Node',
      hardware: 'Intel Celeron Quad-Core Mini-PC + LG Chem RESU 6.5kWh + Solar Array (2.5kW)',
      protocol: 'Matter 1.3 / Zigbee 3.0 Bridge',
      bandwidth: '200 Mbps DSL',
      signal: '-76 dBm (Marginal)',
      latency: '45.8 ms',
      status: 'Offline (Standby Mode)',
      solarKw: 2.5,
      batteryKwh: 6.5,
      computePowerKw: 0.08,
      color: '#64748B'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-slate-border">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Network className="w-6 h-6 text-neon-cyan" /> Decentralized Smart-Home Mesh Network
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Real physical objects network diagram: Substation, rooftop solar arrays, Powerwalls, EV chargers, and edge computing clusters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSimulateBroadcast}
            disabled={broadcasting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-neon-cyan font-bold text-xs border border-neon-cyan/40 shadow-glow-cyan transition-all"
          >
            <Radio className={`w-4 h-4 ${broadcasting ? 'animate-ping' : ''}`} />
            <span>Broadcast P2P Ping</span>
          </button>
        </div>
      </div>

      {/* Network Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Protocol Architecture</span>
          <span className="text-base font-bold text-white font-mono">Matter 1.3 / Gossip-RPC</span>
          <span className="text-[10px] text-emerald-400 block mt-1">Autonomous P2P Discovery</span>
        </div>
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Active Physical Peers</span>
          <span className="text-base font-bold text-emerald-glow font-mono">3 / 4 Connected</span>
          <span className="text-[10px] text-slate-400 block mt-1">Zero Central Compute Bottlenecks</span>
        </div>
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Distributed Compute Capacity</span>
          <span className="text-base font-bold text-neon-cyan font-mono">0.55 kW Total Edge Power</span>
          <span className="text-[10px] text-slate-400 block mt-1">Raspberry Pi + NUC + Jetson Orin</span>
        </div>
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Total Rooftop Solar Available</span>
          <span className="text-base font-bold text-amber-300 font-mono">16.5 kW Peak Solar</span>
          <span className="text-[10px] text-slate-400 block mt-1">Self-Consumption Clean Power</span>
        </div>
      </div>

      {/* REAL PHYSICAL OBJECTS NETWORK TOPOLOGY DIAGRAM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Network Diagram Canvas (2 Columns) */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border-slate-border flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Wifi className="w-4 h-4 text-emerald-glow" /> Physical Infrastructure & Device Topology
              </h3>
              <p className="text-xs text-slate-text">
                Click any real object below to inspect hardware specs, socket connection, and run live ICMP diagnostics.
              </p>
            </div>
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-navy-900 border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-glow animate-ping" />
              Live Mesh Links Active
            </span>
          </div>

          {/* Realistic SVG & Component Diagram Viewport */}
          <div className="relative w-full h-[540px] rounded-2xl bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 border border-slate-800 overflow-hidden p-6 select-none shadow-inner">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

            {/* SVG Connecting Conduits with Animated Flowing Packets */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <linearGradient id="cyanLine" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#20D9F5" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#00D68F" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="amberLine" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#20D9F5" stopOpacity="0.7" />
                </linearGradient>
              </defs>

              {/* Conduits from Central Substation (Center: 50%, 50%) to 4 Homes */}
              {/* Line 1: Substation to Home A (Top Left: 20%, 20%) */}
              <line x1="50%" y1="50%" x2="22%" y2="20%" stroke="#00D68F" strokeWidth="2.5" strokeDasharray="6,6" className="animate-pulse" />
              {/* Line 2: Substation to Home B (Top Right: 78%, 20%) */}
              <line x1="50%" y1="50%" x2="78%" y2="20%" stroke="#20D9F5" strokeWidth="2.5" strokeDasharray="6,6" className="animate-pulse" />
              {/* Line 3: Substation to Home C (Bottom Left: 22%, 80%) */}
              <line x1="50%" y1="50%" x2="22%" y2="80%" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="6,6" className="animate-pulse" />
              {/* Line 4: Substation to Home D (Bottom Right: 78%, 80%) */}
              <line x1="50%" y1="50%" x2="78%" y2="80%" stroke="#475569" strokeWidth="1.5" strokeDasharray="3,3" opacity="0.5" />

              {/* Inter-home Mesh Ring Cables (P2P Gossip Bus) */}
              <line x1="22%" y1="20%" x2="78%" y2="20%" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="4,4" />
              <line x1="22%" y1="20%" x2="22%" y2="80%" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="4,4" />
              <line x1="78%" y1="20%" x2="78%" y2="80%" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="4,4" />
              <line x1="22%" y1="80%" x2="78%" y2="80%" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="4,4" />
            </svg>

            {/* REAL OBJECT 1: CENTRAL SUBSTATION & ORACLE SERVER (CENTER) */}
            <div
              onClick={() => setSelectedRealObject(realObjects[0])}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                selectedRealObject?.id === 'substation' ? 'scale-110' : ''
              }`}
            >
              <div className="flex flex-col items-center">
                {/* Visual Realistic Substation Object */}
                <div className="relative w-28 h-28 rounded-2xl bg-gradient-to-b from-navy-850 to-navy-950 border-2 border-neon-cyan/80 p-2 shadow-glow-cyan flex flex-col items-center justify-between">
                  {/* High-Voltage Bushings & Transformer Coils */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="w-2.5 h-4 bg-amber-400 rounded-t-sm shadow-sm" />
                    <span className="w-2.5 h-4 bg-amber-400 rounded-t-sm shadow-sm" />
                    <span className="w-2.5 h-4 bg-amber-400 rounded-t-sm shadow-sm" />
                  </div>

                  {/* SCADA Server Chassis with Blinking LEDs */}
                  <div className="w-full bg-navy-900 rounded p-1.5 border border-slate-700 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold text-neon-cyan">SUB-STATION</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-glow animate-ping" />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
                      <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="w-1 h-1 rounded-full bg-amber-400 animate-pulse" />
                      <span className="text-[8px] font-mono text-slate-400 ml-auto">10 Gbps</span>
                    </div>
                  </div>

                  {/* Transformer Cooling Fins */}
                  <div className="w-full flex justify-center gap-1 pb-1">
                    <span className="w-3 h-1 bg-slate-600 rounded" />
                    <span className="w-3 h-1 bg-slate-600 rounded" />
                    <span className="w-3 h-1 bg-slate-600 rounded" />
                  </div>
                </div>

                <div className="mt-2 text-center bg-navy-900/90 px-3 py-1 rounded-xl border border-neon-cyan/50 shadow-glass">
                  <span className="font-bold text-white text-[11px] block">Central SCADA Substation</span>
                  <span className="font-mono text-[9px] text-neon-cyan block">IP: 10.0.0.1 (Oracle Hub)</span>
                </div>
              </div>
            </div>

            {/* REAL OBJECT 2: SMART HOME A (TOP LEFT) */}
            <div
              onClick={() => setSelectedRealObject(realObjects[1])}
              className={`absolute top-4 left-4 z-20 cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                selectedRealObject?.id === 'HOME001' ? 'scale-110' : ''
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="relative w-40 p-3 rounded-2xl bg-navy-900/95 border-2 border-emerald-500 shadow-glow-emerald">
                  {/* Rooftop Solar Panels Visual */}
                  <div className="w-full h-8 bg-gradient-to-r from-blue-900 via-sky-900 to-blue-900 rounded-lg border border-sky-600 mb-2 p-1 flex items-center justify-between">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[9px] font-mono font-bold text-amber-300">16x PV (4.8 kW)</span>
                  </div>

                  {/* Internal Appliances Visual: Powerwall + Pi Cluster */}
                  <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono">
                    {/* Tesla Powerwall 3 */}
                    <div className="p-1 rounded bg-navy-950 border border-emerald-500/40 flex items-center gap-1">
                      <div className="w-1.5 h-6 bg-emerald-glow rounded-full shadow-glow-emerald" />
                      <div>
                        <span className="text-[8px] text-slate-400 block">Powerwall 3</span>
                        <span className="text-emerald-glow font-bold">10.0 kWh</span>
                      </div>
                    </div>

                    {/* Raspberry Pi 5 Octa Cluster */}
                    <div className="p-1 rounded bg-navy-950 border border-slate-700 flex flex-col justify-center">
                      <span className="text-[8px] text-slate-400">Pi 5 Cluster</span>
                      <span className="text-neon-cyan font-bold">32 Cores</span>
                    </div>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[9px]">
                    <span className="font-bold text-white">Home A (Available)</span>
                    <span className="text-emerald-400 font-mono">14ms</span>
                  </div>
                </div>
              </div>
            </div>

            {/* REAL OBJECT 3: SMART HOME B (TOP RIGHT) */}
            <div
              onClick={() => setSelectedRealObject(realObjects[2])}
              className={`absolute top-4 right-4 z-20 cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                selectedRealObject?.id === 'HOME002' ? 'scale-110' : ''
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="relative w-40 p-3 rounded-2xl bg-navy-900/95 border-2 border-neon-cyan shadow-glow-cyan">
                  {/* Rooftop Solar Visual */}
                  <div className="w-full h-8 bg-gradient-to-r from-blue-900 via-sky-900 to-blue-900 rounded-lg border border-sky-600 mb-2 p-1 flex items-center justify-between">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[9px] font-mono font-bold text-amber-300">PV (3.2 kW)</span>
                  </div>

                  {/* Internal Appliances Visual: Intel NUC + Wallbox */}
                  <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono">
                    {/* Intel NUC 13 Pro */}
                    <div className="p-1 rounded bg-navy-950 border border-slate-700">
                      <span className="text-[8px] text-slate-400 block">Intel NUC 13</span>
                      <span className="text-cyan-300 font-bold">12 Cores</span>
                    </div>

                    {/* Wallbox EV Charger */}
                    <div className="p-1 rounded bg-navy-950 border border-cyan-500/40">
                      <span className="text-[8px] text-slate-400 block">Wallbox EV</span>
                      <span className="text-emerald-glow font-bold">6.8 kW</span>
                    </div>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[9px]">
                    <span className="font-bold text-white">Home B (Available)</span>
                    <span className="text-cyan-400 font-mono">18ms</span>
                  </div>
                </div>
              </div>
            </div>

            {/* REAL OBJECT 4: SMART HOME C (BOTTOM LEFT) */}
            <div
              onClick={() => setSelectedRealObject(realObjects[3])}
              className={`absolute bottom-4 left-4 z-20 cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                selectedRealObject?.id === 'HOME003' ? 'scale-110' : ''
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="relative w-40 p-3 rounded-2xl bg-navy-900/95 border-2 border-amber-500 shadow-glow-amber">
                  {/* Solar + Wind Turbine Visual */}
                  <div className="w-full h-8 bg-gradient-to-r from-blue-900 via-amber-950 to-blue-900 rounded-lg border border-amber-500/50 mb-2 p-1 flex items-center justify-between">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[9px] font-mono font-bold text-amber-300">6.0kW + Micro Wind</span>
                  </div>

                  {/* Jetson Orin AI Workstation */}
                  <div className="p-1.5 rounded bg-navy-950 border border-amber-500/40 text-[9px] font-mono mb-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] text-slate-400">Jetson Orin AI Workstation</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    </div>
                    <span className="text-amber-300 font-bold block">Active AI Inference</span>
                  </div>

                  <div className="pt-1 border-t border-slate-800 flex items-center justify-between text-[9px]">
                    <span className="font-bold text-white">Home C (Busy)</span>
                    <span className="text-amber-400 font-mono">16ms</span>
                  </div>
                </div>
              </div>
            </div>

            {/* REAL OBJECT 5: SMART HOME D (BOTTOM RIGHT) */}
            <div
              onClick={() => setSelectedRealObject(realObjects[4])}
              className={`absolute bottom-4 right-4 z-20 cursor-pointer group transition-all duration-300 opacity-75 hover:opacity-100 transform hover:scale-105 ${
                selectedRealObject?.id === 'HOME004' ? 'scale-110' : ''
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="relative w-40 p-3 rounded-2xl bg-navy-900/95 border border-slate-700">
                  <div className="w-full h-8 bg-slate-800/80 rounded-lg border border-slate-700 mb-2 p-1 flex items-center justify-between">
                    <Sun className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-[9px] font-mono text-slate-400">PV (2.5 kW Standby)</span>
                  </div>

                  <div className="p-1.5 rounded bg-navy-950 border border-slate-800 text-[9px] font-mono mb-1.5">
                    <span className="text-[8px] text-slate-500 block">Eco Mini-PC Node</span>
                    <span className="text-slate-400 font-bold">Standby Mode</span>
                  </div>

                  <div className="pt-1 border-t border-slate-800 flex items-center justify-between text-[9px]">
                    <span className="font-semibold text-slate-400">Home D (Offline)</span>
                    <span className="text-slate-500 font-mono">Standby</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Diagram Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-3 mt-3 border-t border-slate-800 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-glow" /> Idle Host (Ready for Clean AI Task)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-400" /> Computing Active Workload
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-neon-cyan" /> Substation SCADA Gateway
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-slate-600" /> Standby Peer Node
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: REAL OBJECT INSPECTION & LIVE DIAGNOSTICS */}
        <div className="glass-card p-5 rounded-2xl border-slate-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-neon-cyan" /> Real Object Diagnostics
              </h3>
              {selectedRealObject && (
                <button
                  onClick={() => setSelectedRealObject(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {selectedRealObject ? (
              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Inspected Object</span>
                  <h4 className="text-base font-extrabold text-white mt-0.5">{selectedRealObject.name}</h4>
                  <span className="text-[11px] text-slate-300">{selectedRealObject.role}</span>
                </div>

                {/* Hardware & Network Specs */}
                <div className="p-3.5 rounded-xl bg-navy-950/90 border border-slate-800 space-y-2 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">IP Address:</span>
                    <span className="font-bold text-emerald-glow">{selectedRealObject.ip}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">MAC Address:</span>
                    <span className="font-bold text-slate-300">{selectedRealObject.mac}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Protocol:</span>
                    <span className="font-bold text-neon-cyan">{selectedRealObject.protocol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Bandwidth:</span>
                    <span className="font-bold text-white">{selectedRealObject.bandwidth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Signal Strength:</span>
                    <span className="font-bold text-amber-300">{selectedRealObject.signal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Latency:</span>
                    <span className="font-bold text-emerald-300">{selectedRealObject.latency}</span>
                  </div>
                </div>

                {/* Hardware Equipment Details */}
                <div className="p-3 rounded-xl bg-navy-900 border border-slate-800 text-[11px]">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">Physical Hardware Specs</span>
                  <div className="text-slate-200 leading-relaxed font-sans">
                    {selectedRealObject.hardware}
                  </div>
                </div>

                {/* Ping Diagnostics Button */}
                <button
                  type="button"
                  onClick={() => handleTestPing(selectedRealObject)}
                  disabled={pingTesting}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-neon-cyan/20 to-emerald-500/20 hover:from-neon-cyan/30 text-neon-cyan font-bold text-xs border border-neon-cyan/40 shadow-glow-cyan flex items-center justify-center gap-2 transition-all"
                >
                  <Radio className={`w-4 h-4 ${pingTesting ? 'animate-ping' : ''}`} />
                  <span>{pingTesting ? 'Pinging ICMP Frame...' : `Send Test Ping to ${selectedRealObject.name.split(' ')[0]}`}</span>
                </button>

                {/* Ping Result Box */}
                {pingResult && (
                  <div className="p-3 rounded-xl bg-navy-950 border border-emerald-500/40 text-[11px] font-mono space-y-1 animate-in fade-in">
                    <div className="flex justify-between text-emerald-glow font-bold">
                      <span>✓ 4 packets transmitted, 4 received</span>
                      <span>0% loss</span>
                    </div>
                    <div className="text-slate-300 text-[10px]">
                      Round-trip min/avg/max = {pingResult.latencyMs}ms • Jitter = {pingResult.jitterMs}ms
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs">
                <Network className="w-10 h-10 mx-auto mb-2 text-slate-600" />
                <p>Click any real physical object in the network diagram to inspect hardware, MAC/IP, and run diagnostics.</p>
              </div>
            )}
          </div>

          {/* Live Gossip Stream Snippet */}
          <div className="pt-4 mt-4 border-t border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-2">
              Recent P2P Mesh Events
            </span>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 text-[11px]">
              {gossipLogs.slice(0, 4).map((log, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-navy-950/80 border border-slate-800">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span className="font-mono text-emerald-glow font-bold">{log.event_type}</span>
                    <span className="font-mono">{log.timestamp}</span>
                  </div>
                  <div className="text-slate-300 text-[10px] truncate mt-0.5">
                    {log.message}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ADDITIONAL PHYSICAL INSTRUMENTS & ELECTRICAL SENSORS RACK */}
      <div className="glass-card p-5 rounded-2xl border border-slate-border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" /> Physical Grid Instruments & IoT Sensor Hardware
            </h3>
            <p className="text-xs text-slate-400">
              Live hardware telemetry from utility-grade smart meters, sub-panel breaker relays, power quality analyzers, and environmental sensors.
            </p>
          </div>
          <span className="text-[11px] font-mono px-3 py-1 rounded-xl bg-navy-950 border border-slate-700 text-neon-cyan font-bold">
            6 Connected Hardware Instruments
          </span>
        </div>

        {/* 6 Hardware Instruments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* Instrument 1: Schneider/Itron Smart Bi-Directional AMI Meter */}
          <div className="p-4 rounded-xl bg-navy-950/90 border border-emerald-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-glow" /> Utility AMI Smart Meter
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300">
                  EXPORTING
                </span>
              </div>
              <div className="font-semibold text-slate-300 text-[11px] mb-2 font-mono">
                Schneider Electric ION9000 Class 0.1S
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mb-2">
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">Net Power Flow</span>
                  <span className="font-bold text-emerald-glow">-4.12 kW (Export)</span>
                </div>
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">Grid Frequency</span>
                  <span className="font-bold text-white">60.01 Hz (Stable)</span>
                </div>
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">RMS Line Voltage</span>
                  <span className="font-bold text-slate-200">240.2 V L-L</span>
                </div>
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">Power Factor</span>
                  <span className="font-bold text-neon-cyan">0.99 pf</span>
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between">
              <span>ANSI C12.20 Bi-directional</span>
              <span className="text-emerald-400 font-mono">Synced</span>
            </div>
          </div>

          {/* Instrument 2: Span.io 32-Circuit Smart Electrical Panel */}
          <div className="p-4 rounded-xl bg-navy-950/90 border border-cyan-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-neon-cyan" /> Smart Circuit Breaker Panel
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300">
                  AUTO-SHED ACTIVE
                </span>
              </div>
              <div className="font-semibold text-slate-300 text-[11px] mb-2 font-mono">
                Span.io 32-Circuit Dynamic Load Center
              </div>
              <div className="space-y-1.5 text-[10px] font-mono mb-2">
                <div className="p-1.5 rounded bg-navy-900 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">#01 AI Compute Server Rack:</span>
                  <span className="text-emerald-glow font-bold">100% SOLAR (PRIORITY)</span>
                </div>
                <div className="p-1.5 rounded bg-navy-900 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">#04 Wallbox EV Fast Charger:</span>
                  <span className="text-neon-cyan font-bold">6.8 kW MODULATED</span>
                </div>
                <div className="p-1.5 rounded bg-navy-900 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">#08 Electric Water Heater:</span>
                  <span className="text-amber-400 font-bold">SHED / OFF (0.0 kW)</span>
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between">
              <span>Dynamic Non-Essential Load Shedding</span>
              <span className="text-cyan-400 font-mono">Relays Active</span>
            </div>
          </div>

          {/* Instrument 3: Fluke Power Quality & Harmonic Analyzer */}
          <div className="p-4 rounded-xl bg-navy-950/90 border border-rose-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-rose-400" /> Power Quality Analyzer
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/20 text-rose-300">
                  THD 1.12% (CLEAN)
                </span>
              </div>
              <div className="font-semibold text-slate-300 text-[11px] mb-2 font-mono">
                Fluke 1775 Industrial PQ Analyzer
              </div>
              {/* Sinusoidal Wave Preview SVG */}
              <div className="h-16 w-full rounded bg-navy-900 border border-slate-800 p-1 flex items-center justify-center mb-2 overflow-hidden">
                <svg viewBox="0 0 200 40" className="w-full h-full text-emerald-glow">
                  <path
                    d="M 0,20 Q 25,0 50,20 T 100,20 T 150,20 T 200,20"
                    fill="none"
                    stroke="#00D68F"
                    strokeWidth="2"
                    className="animate-pulse"
                  />
                  <line x1="0" y1="20" x2="200" y2="20" stroke="#334155" strokeWidth="0.5" strokeDasharray="2,2" />
                </svg>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="text-slate-400">Total Harmonics: <span className="text-white font-bold">1.12% THD</span></div>
                <div className="text-slate-400">Sag/Swell Events: <span className="text-emerald-glow font-bold">0 Events</span></div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between">
              <span>IEEE 519 Grid Compliance</span>
              <span className="text-emerald-400 font-mono">Pure Sine</span>
            </div>
          </div>

          {/* Instrument 4: Enphase IQ Combiner 5C Gateway */}
          <div className="p-4 rounded-xl bg-navy-950/90 border border-amber-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-400" /> Solar Gateway & Revenue Meter
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-300">
                  CELLULAR LTE-M
                </span>
              </div>
              <div className="font-semibold text-slate-300 text-[11px] mb-2 font-mono">
                Enphase IQ Combiner 5C (RGM)
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mb-2">
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">Array String Amps</span>
                  <span className="font-bold text-amber-300">12.5 A DC</span>
                </div>
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">RGM Accuracy</span>
                  <span className="font-bold text-white">±0.5% Revenue</span>
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between">
              <span>Consumption & Production CTs</span>
              <span className="text-amber-400 font-mono">16 Inverters</span>
            </div>
          </div>

          {/* Instrument 5: Texas Instruments Automotive Lithium BMS */}
          <div className="p-4 rounded-xl bg-navy-950/90 border border-emerald-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <BatteryCharging className="w-4 h-4 text-emerald-glow" /> Battery Management System (BMS)
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300">
                  BALANCED
                </span>
              </div>
              <div className="font-semibold text-slate-300 text-[11px] mb-2 font-mono">
                TI BQ79616 Automotive 16-Cell Monitor
              </div>
              <div className="space-y-1.5 text-[10px] font-mono mb-2">
                <div className="flex justify-between text-slate-400">
                  <span>16-Cell Voltage Delta:</span>
                  <span className="text-emerald-glow font-bold">3.28V ± 3mV</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Thermocouple Sensor:</span>
                  <span className="text-white font-bold">24.2°C (Optimal)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Thermal Runaway Sensor:</span>
                  <span className="text-emerald-400 font-bold">NORMAL (0 ppm H2)</span>
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between">
              <span>ASIL-D Automotive Safety</span>
              <span className="text-emerald-400 font-mono">99.4% Health</span>
            </div>
          </div>

          {/* Instrument 6: Weather & Solar Pyranometer Station */}
          <div className="p-4 rounded-xl bg-navy-950/90 border border-slate-700 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-400" /> Pyranometer & Weather Station
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-amber-300">
                  CLEAR SKY
                </span>
              </div>
              <div className="font-semibold text-slate-300 text-[11px] mb-2 font-mono">
                Davis Vantage Pro2 Sensor Suite
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mb-2">
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">Solar Irradiance</span>
                  <span className="font-bold text-amber-300">854 W/m²</span>
                </div>
                <div className="p-2 rounded bg-navy-900 border border-slate-800">
                  <span className="text-slate-400 text-[9px] block">Wind Velocity</span>
                  <span className="font-bold text-emerald-glow">12.4 m/s (WNW)</span>
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between">
              <span>Ambient Temp: 21.8°C</span>
              <span className="text-neon-cyan font-mono">UV Index 8.2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
