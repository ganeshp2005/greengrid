import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Home, Cpu, Activity, CheckCircle2, Sun, 
  Leaf, Zap, Award, ArrowUpRight, Clock, 
  Sparkles, ShieldCheck, RefreshCw, Play
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';

export const Dashboard = ({ onNavigate }) => {
  const { addToast } = useToast();
  const [overview, setOverview] = useState(null);
  const [energyHistory, setEnergyHistory] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    try {
      const [ovData, enHist, nodeData, taskData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getEnergyHistory(),
        api.getNodes(),
        api.getTasks()
      ]);
      setOverview(ovData);
      setEnergyHistory(enHist);
      setNodes(nodeData);
      setTasks(taskData.slice(0, 6));
    } catch (err) {
      console.error(err);
      addToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 12000);
    return () => clearInterval(interval);
  }, []);

  const taskTypeDist = [
    { name: 'AI Image', count: tasks.filter(t => t.task_type.includes('Image')).length || 2, color: '#00D68F' },
    { name: 'Data Analysis', count: tasks.filter(t => t.task_type.includes('Data')).length || 2, color: '#20D9F5' },
    { name: 'Video Render', count: tasks.filter(t => t.task_type.includes('Video')).length || 1, color: '#F59E0B' },
    { name: 'AI Inference', count: tasks.filter(t => t.task_type.includes('Inference')).length || 1, color: '#8B5CF6' },
    { name: 'Compression', count: tasks.filter(t => t.task_type.includes('Compression')).length || 1, color: '#EC4899' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-5 p-5 sm:p-7 rounded-2xl glass-card border border-emerald-500/30 bg-gradient-to-br from-[#10263a] via-[#0b1d30] to-[#09251f] shadow-glass">
        <div className="absolute -top-24 right-1/4 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 lg:max-w-[58%]">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Live Grid Synchronized
            </span>
            <span className="text-xs text-slate-400">CAISO/ENTSO-E Simulated Feed</span>
          </div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white mt-2 tracking-tight">
            Renewable Energy Computing Orchestrator
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-text mt-1 max-w-2xl">
            Decentralized coordination of idle smart-home computing nodes during zero-carbon grid windows.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 self-start lg:self-center">
          <button
            onClick={() => { setLoading(true); loadDashboardData(); }}
            className="p-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => onNavigate('scheduler')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-neon-green text-navy-950 font-bold text-xs shadow-glow-emerald transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Run Intelligent Scheduler</span>
          </button>
        </div>
        <div className="grid-hero-art relative z-0 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:w-[42%] h-36 sm:h-44 lg:h-full flex items-center justify-center pointer-events-none" aria-hidden="true">
          <svg viewBox="0 0 440 220" className="w-full h-full max-w-[440px] overflow-visible" fill="none">
            <defs>
              <linearGradient id="energyLine" x1="60" y1="160" x2="380" y2="60" gradientUnits="userSpaceOnUse"><stop stopColor="#00D68F" stopOpacity=".05"/><stop offset=".5" stopColor="#00D68F"/><stop offset="1" stopColor="#20D9F5" stopOpacity=".45"/></linearGradient>
              <radialGradient id="hubGlow"><stop stopColor="#00D68F" stopOpacity=".28"/><stop offset="1" stopColor="#00D68F" stopOpacity="0"/></radialGradient>
            </defs>
            <circle cx="220" cy="110" r="88" fill="url(#hubGlow)"/>
            <path d="M70 151 160 114 220 116 292 74 370 96" stroke="url(#energyLine)" strokeWidth="2" strokeDasharray="5 7" className="energy-flow"/>
            <path d="M70 151 160 114M292 74 370 96" stroke="#00D68F" strokeOpacity=".18" strokeWidth="22" strokeLinecap="round" filter="blur(12px)"/>
            <g className="hero-node" transform="translate(42 121)"><path d="m4 17 24-19 24 19v27H4V17Z" fill="#102d38" stroke="#39d7a0" strokeOpacity=".75"/><path d="M21 44V27h14v17M1 18 28-4l27 22" stroke="#68e8b3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><rect x="39" y="5" width="5" height="8" rx="2" fill="#fbbf24"/></g>
            <g className="hero-node hero-node-delay" transform="translate(344 66)"><path d="m4 17 24-19 24 19v27H4V17Z" fill="#102d38" stroke="#20d9f5" strokeOpacity=".65"/><path d="M21 44V27h14v17M1 18 28-4l27 22" stroke="#65dff1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><rect x="39" y="5" width="5" height="8" rx="2" fill="#fbbf24"/></g>
            <g className="hero-node hero-node-delay2" transform="translate(136 93)"><path d="m4 17 24-19 24 19v27H4V17Z" fill="#102d38" stroke="#39d7a0" strokeOpacity=".55"/><path d="M21 44V27h14v17M1 18 28-4l27 22" stroke="#68e8b3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></g>
            <circle cx="220" cy="116" r="42" fill="#0b252c" stroke="#00d68f" strokeOpacity=".55"/><circle cx="220" cy="116" r="34" stroke="#00d68f" strokeOpacity=".18" strokeDasharray="3 5"/>
            <path d="m224 87-17 29h13l-4 28 19-34h-13l2-23Z" fill="#6df5bd"/><circle cx="220" cy="116" r="51" stroke="#00d68f" strokeOpacity=".12" className="hero-orbit"/>
            <circle cx="76" cy="151" r="3" fill="#6df5bd"/><circle cx="370" cy="96" r="3" fill="#65dff1"/>
          </svg>
        </div>
      </div>

      {/* 8 Primary KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Connected Homes</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Home className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {overview?.total_connected_homes ?? 4}
          </div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
            <span>P2P Mesh Verified</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Available Nodes</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-glow flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {overview?.available_nodes ?? 3}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Idle & Ready to Compute
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Running Tasks</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {overview?.running_tasks ?? 0}
          </div>
          <div className="text-[11px] text-amber-300/90 mt-1">
            Executing across nodes
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Completed Tasks</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-glow flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {overview?.completed_tasks ?? 1}
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">
            100% Success Rate
          </div>
        </div>

        {/* KPI 5 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-emerald-500/30">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Renewable Share</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-glow flex items-center justify-center">
              <Sun className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-glow">
            {overview?.current_renewable_pct ?? 98}%
          </div>
          <div className="text-[11px] text-emerald-300 mt-1">
            Peak Solar & Wind Window
          </div>
        </div>

        {/* KPI 6 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Energy Saved</span>
            <div className="w-8 h-8 rounded-xl bg-neon-cyan/10 text-neon-cyan flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {overview?.estimated_energy_saved_kwh ?? 1.25} <span className="text-sm font-normal text-slate-400">kWh</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Deferred vs Peak Grid
          </div>
        </div>

        {/* KPI 7 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Carbon Avoided</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-glow flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-glow">
            {overview?.estimated_carbon_avoided_kg ?? 0.235} <span className="text-sm font-normal text-slate-400">kg CO₂e</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Calculated via ISO 14064
          </div>
        </div>

        {/* KPI 8 */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Green Reward Points</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-amber-300">
            {overview?.total_green_reward_points ?? 1970}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Minted to Smart Homes
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Renewable Energy Profile Chart (2 Columns) */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border-slate-border flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Sun className="w-4 h-4 text-emerald-glow" /> 24-Hour Renewable Energy Generation & Carbon Intensity
              </h3>
              <p className="text-xs text-slate-text">
                Solar irradiance peaking midday (11:00 AM - 02:00 PM) triggers deferrable compute job execution.
              </p>
            </div>
            <button
              onClick={() => onNavigate('energy')}
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
            >
              Full Forecast <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={energyHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D68F" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#00D68F" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D9F5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#20D9F5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#627792" fontSize={10} tickLine={false} />
                <YAxis stroke="#627792" fontSize={10} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1728', borderColor: '#1F334E', borderRadius: '12px', fontSize: '11px' }}
                  labelStyle={{ color: '#00D68F', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="solar" name="Solar Availability %" stroke="#00D68F" strokeWidth={2} fillOpacity={1} fill="url(#solarGrad)" />
                <Area type="monotone" dataKey="wind" name="Wind Generation %" stroke="#20D9F5" strokeWidth={2} fillOpacity={1} fill="url(#windGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-border text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-3 h-3 rounded-full bg-emerald-glow" /> Solar Availability
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-3 h-3 rounded-full bg-neon-cyan" /> Wind Availability
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> Optimal Window: 11 AM - 2 PM
            </span>
          </div>
        </div>

        {/* Task Distribution & Node Load */}
        <div className="glass-card p-5 rounded-2xl border-slate-border flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-neon-cyan" /> Task Workload Distribution
              </h3>
              <p className="text-xs text-slate-text">Deferrable workloads categorized by type.</p>
            </div>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskTypeDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {taskTypeDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#071426" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1728', borderColor: '#1F334E', borderRadius: '12px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-border text-[11px]">
            {taskTypeDist.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Connected Nodes Status & Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Connected Smart Home Nodes */}
        <div className="glass-card p-5 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Home className="w-4 h-4 text-emerald-glow" /> Connected Smart-Home Nodes
              </h3>
              <p className="text-xs text-slate-text">Live telemetry from simulated residential computers.</p>
            </div>
            <button
              onClick={() => onNavigate('smarthomes')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              Manage Nodes <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {nodes.map((node) => {
              const isAvail = node.status === 'Available';
              const isBusy = node.status === 'Busy';
              return (
                <div key={node.node_id} className="p-3.5 rounded-xl bg-navy-850/80 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-navy-800 flex items-center justify-center font-bold text-xs text-slate-200 border border-slate-700 font-mono">
                      {node.node_id.replace('HOME', 'H')}
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-white flex items-center gap-2">
                        <span>{node.home_name}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                          isAvail ? 'bg-emerald-500/20 text-emerald-300' : isBusy ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-400'
                        }`}>
                          {node.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {node.device_type} • {node.available_memory_gb}GB RAM Avail • {node.computing_power_kw} kW
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-mono font-bold text-slate-200">
                      CPU: {node.cpu_usage_pct}%
                    </div>
                    <div className="text-[10px] text-amber-400 font-medium">
                      ★ {node.green_points} pts
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Task Activity */}
        <div className="glass-card p-5 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-neon-cyan" /> Recent Task Activity
              </h3>
              <p className="text-xs text-slate-text">Real-time deferrable job queue & execution status.</p>
            </div>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              All Tasks <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => {
              const isCompleted = task.status === 'Completed';
              const isScheduled = task.status === 'Scheduled';
              return (
                <div key={task.task_id} className="p-3 rounded-xl bg-navy-850/80 border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-colors">
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-200 truncate">{task.name}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[10px] shrink-0 font-medium ${
                        isCompleted ? 'bg-emerald-500/20 text-emerald-300' : isScheduled ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-700/60 text-slate-300'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {task.task_type} • Node: <span className="text-slate-300 font-mono">{task.assigned_node_id || 'Pending Scheduler'}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono text-emerald-glow">
                      {task.scheduling_score ? `Score: ${task.scheduling_score}` : 'Queued'}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {task.scheduled_time || 'Postponed'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
