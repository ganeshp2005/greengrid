import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Sparkles, Sliders, CheckCircle2, Clock, 
  Cpu, Leaf, Zap, ArrowRight, Play, RefreshCw, AlertCircle, Info 
} from 'lucide-react';

export const IntelligentScheduler = () => {
  const { addToast } = useToast();
  const [running, setRunning] = useState(false);
  const [schedulerResults, setSchedulerResults] = useState(null);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [nodes, setNodes] = useState([]);

  // Configurable weights
  const [w1, setW1] = useState(0.45);
  const [w2, setW2] = useState(0.25);
  const [w3, setW3] = useState(0.15);
  const [w4, setW4] = useState(0.15);

  const applyPreset = (preset) => {
    if (preset === 'ultra_clean') {
      setW1(0.60);
      setW2(0.30);
      setW3(0.05);
      setW4(0.05);
      addToast('Preset applied: Maximum Renewable Energy & Zero Carbon Priority', 'info');
    } else if (preset === 'balanced') {
      setW1(0.45);
      setW2(0.25);
      setW3(0.15);
      setW4(0.15);
      addToast('Preset applied: Balanced Grid & Device Load', 'info');
    } else if (preset === 'deadline') {
      setW1(0.25);
      setW2(0.15);
      setW3(0.40);
      setW4(0.20);
      addToast('Preset applied: Urgency & Strict Deadline Driven', 'info');
    }
  };

  const loadData = async () => {
    try {
      const [tList, nList, sResults] = await Promise.all([
        api.getTasks(),
        api.getNodes(),
        api.getSchedulerResults()
      ]);
      setPendingTasks(tList);
      setNodes(nList);
      if (sResults.history && sResults.history.length > 0) {
        setSchedulerResults(sResults.history[sResults.history.length - 1]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRunScheduler = async () => {
    setRunning(true);
    try {
      const weights = {
        w1_renewable: parseFloat(w1),
        w2_carbon: parseFloat(w2),
        w3_urgency: parseFloat(w3),
        w4_node_util: parseFloat(w4)
      };

      const result = await api.runScheduler(weights);
      setSchedulerResults(result);
      addToast(`Intelligent Scheduler executed! ${result.allocated_count} tasks allocated across smart homes.`, 'success', 'Optimization Complete');
      loadData();
    } catch (err) {
      addToast(err.message || 'Scheduler failed to run', 'error');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-emerald-500/40 shadow-glass">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-neon-green" /> Core GreenGrid Innovation
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Intelligent Renewable-Aware Scheduling Engine
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Multi-objective optimization algorithm balancing solar/wind availability, grid carbon intensity, deadline urgency, and node hardware capacity.
          </p>
        </div>

        <button
          onClick={handleRunScheduler}
          disabled={running}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-neon-green hover:from-emerald-400 text-navy-950 font-black text-sm shadow-glow-emerald transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
        >
          {running ? (
            <>
              <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
              <span>Optimizing Allocations...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Run Intelligent Scheduler</span>
            </>
          )}
        </button>
      </div>

      {/* PLAIN-ENGLISH HOW IT WORKS EXPLAINER (HIGHLY UNDERSTANDABLE) */}
      <div className="p-4 rounded-2xl glass-card border border-slate-border text-xs">
        <h3 className="font-bold text-sm text-white mb-1 flex items-center gap-2">
          <Leaf className="w-4 h-4 text-emerald-glow" /> How the GreenGrid Scheduling Engine Solves the Clean Energy Dilemma
        </h3>
        <p className="text-slate-300 text-xs leading-relaxed">
          Standard cloud servers run compute jobs immediately upon arrival. This often coincides with <strong>evening peak electricity demand (5:00 PM – 9:00 PM)</strong> when utilities fire up polluting coal and natural gas peaker plants (producing <span className="text-rose-400 font-bold font-mono">420 g CO₂e/kWh</span>). 
          <strong> GreenGrid's scheduler holds deferrable jobs</strong> and dispatches them during the <strong>midday rooftop solar window (10:00 AM – 2:00 PM)</strong> when smart homes produce surplus green power (<span className="text-emerald-glow font-bold font-mono">140 g CO₂e/kWh</span>), cutting net computing emissions by <strong>66.7%</strong>.
        </p>
      </div>

      {/* 24-HOUR VISUAL SCHEDULE TIMELINE GANTT (CLEAR VISUAL MATRIX) */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-neon-cyan" /> 24-Hour Autonomous Dispatch Matrix
            </h3>
            <p className="text-xs text-slate-text">
              Color-coded grid windows showing where tasks are deferred vs where clean execution occurs.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-300">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500" /> Optimal Solar (Jobs Scheduled)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-rose-500" /> Dirty Peaker (Jobs Blocked)</span>
          </div>
        </div>

        {/* 24-Hour Timeline Bar */}
        <div className="grid grid-cols-6 sm:grid-cols-12 lg:grid-cols-24 gap-1 select-none font-mono text-[10px] text-center my-3">
          {Array.from({ length: 24 }).map((_, h) => {
            const isGreen = h >= 10 && h <= 14;
            const isDirty = h >= 17 && h <= 21;
            const isCurrent = h === 12;

            return (
              <div
                key={h}
                className={`p-2 rounded-lg border flex flex-col justify-between transition-all ${
                  isGreen
                    ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 font-bold shadow-sm'
                    : isDirty
                    ? 'bg-rose-950/30 border-rose-800/50 text-rose-300'
                    : 'bg-navy-950 border-slate-800 text-slate-400'
                } ${isCurrent ? 'ring-2 ring-emerald-glow' : ''}`}
              >
                <span>{h % 12 === 0 ? 12 : h % 12}{h >= 12 ? 'p' : 'a'}</span>
                <span className="text-[8px] mt-1 block">
                  {isGreen ? '☀️ CLEAN' : isDirty ? '⛔ DIRTY' : 'HOLD'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="p-3 rounded-xl bg-navy-950/80 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-emerald-glow font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-glow" /> Active Optimization Strategy:
          </span>
          <span>Shifting 5 pending jobs from 18:00 (Fossil Peakers) ➔ 12:00 (Midday Solar Peak on Homes A & B)</span>
        </div>
      </div>

      {/* 10-Step Workflow Interactive Pipeline Card */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
          <Info className="w-4 h-4 text-neon-cyan" /> 10-Step Autonomous Scheduling Workflow
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          {[
            { step: '1', title: 'Task Queue', desc: 'Receive deferrable jobs' },
            { step: '2', title: 'Postpone Check', desc: 'Validate deadline limits' },
            { step: '3', title: 'Renewable Forecast', desc: 'Scan 24h solar/wind curves' },
            { step: '4', title: 'Node Discovery', desc: 'Poll P2P available peers' },
            { step: '5', title: 'Capacity Match', desc: 'Verify RAM & CPU headroom' },
            { step: '6', title: 'Window Select', desc: 'Compute max green slot' },
            { step: '7', title: 'Node Selection', desc: 'Rank optimal residential host' },
            { step: '8', title: 'Job Allocation', desc: 'Assign task & dispatch params' },
            { step: '9', title: 'P2P Dispatch', desc: 'Secure gossip handoff' },
            { step: '10', title: 'EVM Settlement', desc: 'Log on Hardhat Blockchain' },
          ].map((item) => (
            <div key={item.step} className="p-2.5 rounded-xl bg-navy-850/80 border border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="font-mono font-bold text-emerald-glow">Step {item.step}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500/60" />
              </div>
              <div className="font-semibold text-white text-[11px]">{item.title}</div>
              <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Configurable Mathematical Scoring Formula & Weight Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Weights Configuration (1 Column) */}
        <div className="glass-card p-5 rounded-2xl border-slate-border space-y-4">
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-glow" /> Configurable Scoring Weights
            </h3>
            <p className="text-xs text-slate-text mt-0.5">
              Tune algorithm sensitivity to clean energy vs task urgency.
            </p>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center gap-1.5 pt-1">
            <button
              onClick={() => applyPreset('ultra_clean')}
              className="flex-1 py-1 px-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-semibold text-[10px] border border-emerald-500/30"
            >
              Ultra Clean
            </button>
            <button
              onClick={() => applyPreset('balanced')}
              className="flex-1 py-1 px-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 font-semibold text-[10px] border border-slate-700"
            >
              Balanced
            </button>
            <button
              onClick={() => applyPreset('deadline')}
              className="flex-1 py-1 px-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold text-[10px] border border-amber-500/30"
            >
              Urgent
            </button>
          </div>

          <div className="space-y-3 pt-2 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>W1: Renewable Availability</span>
                <span className="font-mono font-bold text-emerald-glow">{w1}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={w1}
                onChange={(e) => setW1(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>W2: Carbon Intensity Penalty</span>
                <span className="font-mono font-bold text-rose-400">{w2}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.6"
                step="0.05"
                value={w2}
                onChange={(e) => setW2(parseFloat(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>W3: Deadline Urgency Penalty</span>
                <span className="font-mono font-bold text-amber-400">{w3}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.6"
                step="0.05"
                value={w3}
                onChange={(e) => setW3(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>W4: Node Utilization Penalty</span>
                <span className="font-mono font-bold text-neon-cyan">{w4}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.5"
                step="0.05"
                value={w4}
                onChange={(e) => setW4(parseFloat(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          {/* Formula Display */}
          <div className="p-3 rounded-xl bg-navy-950 border border-slate-800 text-[11px] font-mono text-slate-300 leading-relaxed">
            <span className="text-slate-400 block text-[10px] font-sans font-semibold mb-1">Scoring Objective Function:</span>
            <span className="text-emerald-glow">Score = </span>
            <span>({w1} × Renewable) </span>
            <span className="text-rose-400">- ({w2} × Carbon) </span>
            <span className="text-amber-400">- ({w3} × Urgency) </span>
            <span className="text-neon-cyan">- ({w4} × NodeLoad)</span>
          </div>
        </div>

        {/* Right: Allocation Results & Decision Explanations (2 Columns) */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border-slate-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-glow" /> Dynamic Allocation Recommendations
              </h3>
              {schedulerResults?.timestamp && (
                <span className="text-[10px] text-slate-400 font-mono">
                  Last Run: {schedulerResults.timestamp}
                </span>
              )}
            </div>

            {schedulerResults?.task_allocations ? (
              <div className="space-y-3">
                {schedulerResults.task_allocations.map((item) => {
                  const alloc = item.allocation;
                  const isSuccess = alloc.success;

                  return (
                    <div
                      key={item.task_id}
                      className={`p-4 rounded-xl border text-xs transition-all ${
                        isSuccess ? 'bg-navy-850/80 border-slate-800 hover:border-emerald-500/40' : 'bg-rose-950/20 border-rose-900/40'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-bold text-white text-sm flex items-center gap-2">
                            <span>{item.task_name}</span>
                            <span className="font-mono text-[10px] text-slate-400">({item.task_id})</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Priority: <strong className="text-slate-200">{item.priority}</strong> • Type: {item.task_type}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-base font-extrabold font-mono text-emerald-glow">
                            {alloc.score ? `${alloc.score}/100` : 'N/A'}
                          </div>
                          <div className="text-[10px] text-slate-400">GreenGrid Score</div>
                        </div>
                      </div>

                      {/* Explanation Reason Box */}
                      <div className="p-2.5 rounded-lg bg-navy-950/80 border border-slate-800 text-[11px] text-slate-300 mb-2">
                        <strong className="text-emerald-300">Decision Rationale: </strong>
                        <span>{alloc.reason}</span>
                      </div>

                      {/* Details row */}
                      {isSuccess && (
                        <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-400 pt-1">
                          <div>
                            Allocated Node: <strong className="text-white font-mono">{alloc.assigned_node_id}</strong>
                          </div>
                          <div>
                            Execution Window: <strong className="text-white font-mono">{alloc.scheduled_time}</strong>
                          </div>
                          <div>
                            Renewable Share: <strong className="text-emerald-glow font-mono">{alloc.renewable_pct}%</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 space-y-3">
                <Sparkles className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs">Click "Run Intelligent Scheduler" to evaluate queued tasks against renewable forecasts.</p>
              </div>
            )}
          </div>

          {schedulerResults && (
            <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800 text-xs text-slate-400">
              <span>Evaluated: <strong className="text-white">{schedulerResults.tasks_evaluated}</strong> tasks</span>
              <span>Allocated: <strong className="text-emerald-glow">{schedulerResults.allocated_count}</strong></span>
              <span>Deferred to Peak Solar: <strong className="text-amber-400">{schedulerResults.deferred_count}</strong></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
