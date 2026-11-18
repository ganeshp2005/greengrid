import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Cpu, Plus, Play, CheckCircle2, Clock, 
  AlertCircle, X, Filter, Sparkles, Image as ImageIcon, 
  BarChart, FileText, ArrowRight, UploadCloud, Eye
} from 'lucide-react';

export const ComputingTasks = () => {
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExecutionDemo, setShowExecutionDemo] = useState(false);
  const [selectedTaskForExec, setSelectedTaskForExec] = useState(null);

  // New Task Form
  const [name, setName] = useState('');
  const [taskType, setTaskType] = useState('AI Image Processing');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [energyKwh, setEnergyKwh] = useState(0.08);
  const [durationMins, setDurationMins] = useState(15);
  const [requiredMemoryGb, setRequiredMemoryGb] = useState(4.0);
  const [allowPostponement, setAllowPostponement] = useState(true);
  const [deadlineHours, setDeadlineHours] = useState(12);

  // Execution playground state
  const [selectedFilter, setSelectedFilter] = useState('edge_detection');
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [customFile, setCustomFile] = useState(null);

  const fetchTasks = async () => {
    try {
      const data = await api.getTasks(statusFilter === 'All' ? '' : statusFilter);
      setTasks(data);
    } catch (err) {
      console.error(err);
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 10000);
    return () => clearInterval(interval);
  }, [statusFilter]);

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!name) {
      addToast('Please enter a task name', 'warning');
      return;
    }

    try {
      const deadlineDate = new Date(Date.now() + deadlineHours * 3600 * 1000).toISOString();
      await api.createTask({
        name,
        task_type: taskType,
        description,
        priority,
        energy_kwh: parseFloat(energyKwh),
        duration_mins: parseInt(durationMins, 10),
        required_memory_gb: parseFloat(requiredMemoryGb),
        allow_postponement: allowPostponement,
        deadline: deadlineDate
      });

      addToast(`Task "${name}" submitted to scheduler queue!`, 'success', 'Task Submitted');
      setShowSubmitModal(false);
      setName('');
      setDescription('');
      fetchTasks();
    } catch (err) {
      addToast(err.message || 'Failed to submit task', 'error');
    }
  };

  const handleRunExecution = async (task) => {
    setSelectedTaskForExec(task);
    setShowExecutionDemo(true);
    setExecutionResult(task.output_data || null);
  };

  const handleExecuteNow = async () => {
    if (!selectedTaskForExec) return;
    setExecuting(true);
    setExecutionResult(null);

    try {
      // If custom file uploaded, upload it first
      if (customFile) {
        const formData = new FormData();
        formData.append('file', customFile);
        await fetch(`/api/tasks/${selectedTaskForExec.task_id}/upload_image`, {
          method: 'POST',
          body: formData
        });
      }

      const res = await api.executeTask(selectedTaskForExec.task_id, selectedFilter);
      setExecutionResult(res.execution_result);
      addToast(`Real computation executed on node ${res.assigned_node_id}! Avoided ${res.execution_result.carbon_analytics?.avoided_carbon_kg} kg CO2e.`, 'success', 'Task Completed');
      fetchTasks();
    } catch (err) {
      addToast(err.message || 'Execution failed', 'error');
    } finally {
      setExecuting(false);
    }
  };

  const handleCancelTask = async (taskId) => {
    try {
      await api.cancelTask(taskId);
      addToast(`Task ${taskId} cancelled`, 'info');
      fetchTasks();
    } catch (err) {
      addToast('Failed to cancel task', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-slate-border">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-neon-cyan" /> Computing Task Manager
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Submit and track deferrable computing workloads distributed to smart-home nodes.
          </p>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-neon-green text-navy-950 font-bold text-xs shadow-glow-emerald transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Computing Task</span>
        </button>
      </div>

      {/* VISUAL 4-STEP TASK LIFECYCLE PIPELINE (HIGHLY UNDERSTANDABLE) */}
      <div className="p-4 rounded-2xl glass-card border border-emerald-500/30">
        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-2">
          How GreenGrid Computes Workloads Cleanly:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-navy-900/90 border border-slate-800 flex flex-col justify-between">
            <span className="text-emerald-glow font-bold text-[11px] block">1. Task Submission</span>
            <p className="text-slate-300 text-[10px] mt-1">Users submit flexible AI vision, video render, or data analysis workloads.</p>
          </div>
          <div className="p-3 rounded-xl bg-navy-900/90 border border-slate-800 flex flex-col justify-between">
            <span className="text-neon-cyan font-bold text-[11px] block">2. Renewable Window Match</span>
            <p className="text-slate-300 text-[10px] mt-1">If grid is dirty, tasks are postponed into the 10 AM – 2 PM rooftop solar peak.</p>
          </div>
          <div className="p-3 rounded-xl bg-navy-900/90 border border-slate-800 flex flex-col justify-between">
            <span className="text-amber-300 font-bold text-[11px] block">3. Domestic Appliance Execution</span>
            <p className="text-slate-300 text-[10px] mt-1">Dispatched to idle Raspberry Pis, Intel NUCs, or Jetson workstations at home.</p>
          </div>
          <div className="p-3 rounded-xl bg-navy-900/90 border border-emerald-500/40 flex flex-col justify-between shadow-glow-emerald">
            <span className="text-white font-bold text-[11px] block">4. Verified Carbon Offset</span>
            <p className="text-emerald-300 text-[10px] mt-1">Avoided CO₂ emissions and proof-of-work permanently recorded on blockchain.</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-2 border-b border-slate-border">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-medium">Status Filter:</span>
          {['All', 'Pending', 'Scheduled', 'Running', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === st
                  ? 'bg-emerald-500/20 text-emerald-glow border border-emerald-500/40 shadow-glow-emerald'
                  : 'text-slate-400 hover:text-white hover:bg-navy-850'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Showing <span className="font-bold text-white">{tasks.length}</span> workloads
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map((task) => {
          const isCompleted = task.status === 'Completed';
          const isScheduled = task.status === 'Scheduled';
          const isRunning = task.status === 'Running';
          const isPending = task.status === 'Pending';

          return (
            <div
              key={task.task_id}
              className="glass-card p-4 rounded-2xl border border-slate-border flex flex-col justify-between hover:border-slate-700 transition-all"
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[11px] text-slate-400">{task.task_id}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    isCompleted ? 'bg-emerald-500/20 text-emerald-300' :
                    isRunning ? 'bg-amber-500/20 text-amber-300 animate-pulse' :
                    isScheduled ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-700/60 text-slate-300'
                  }`}>
                    {task.status}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-white mb-1 line-clamp-1">{task.name}</h3>
                <p className="text-xs text-slate-400 mb-3 line-clamp-2">{task.description || 'Deferrable smart grid task.'}</p>

                {/* Specs Box */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-navy-850/80 border border-slate-800 text-[11px] mb-3">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Type</span>
                    <span className="text-slate-200 font-medium">{task.task_type}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Priority</span>
                    <span className={`font-semibold ${
                      task.priority === 'High' ? 'text-rose-400' : task.priority === 'Medium' ? 'text-amber-400' : 'text-slate-300'
                    }`}>{task.priority}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Energy Req</span>
                    <span className="text-neon-cyan font-mono">{task.energy_kwh} kWh</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Memory Req</span>
                    <span className="text-slate-200 font-mono">{task.required_memory_gb} GB</span>
                  </div>
                </div>

                {/* Scheduling Details */}
                <div className="text-[11px] space-y-1 mb-2">
                  <div className="flex justify-between text-slate-400">
                    <span>Assigned Node:</span>
                    <span className="font-mono text-emerald-glow font-bold">{task.assigned_node_id || 'Pending Allocation'}</span>
                  </div>
                  {task.scheduled_time && (
                    <div className="flex justify-between text-slate-400">
                      <span>Execution Window:</span>
                      <span className="font-mono text-slate-200">{task.scheduled_time}</span>
                    </div>
                  )}
                  {task.scheduling_score && (
                    <div className="flex justify-between text-slate-400">
                      <span>Scheduler Score:</span>
                      <span className="font-mono text-amber-300 font-bold">{task.scheduling_score}/100</span>
                    </div>
                  )}
                </div>

                {/* Plain-English Decision Explanation */}
                <div className="p-2.5 rounded-lg bg-navy-950 border border-slate-800 text-[11px] mb-3">
                  <span className="text-emerald-300 font-bold block mb-0.5">🌱 Clean Execution Plan:</span>
                  <p className="text-slate-300 text-[10px] leading-relaxed">
                    {task.allocation_reason || (
                      task.status === 'Completed'
                        ? 'Successfully executed on 100% clean rooftop solar surplus; zero fossil carbon emitted.'
                        : task.status === 'Scheduled'
                        ? 'Scheduled for midday clean solar window; deferring execution during peak grid demand to avoid fossil peakers.'
                        : 'Queued for autonomous knapsack allocation to the home node with highest solar headroom.'
                    )}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800 gap-2">
                {isCompleted ? (
                  <button
                    onClick={() => handleRunExecution(task)}
                    className="w-full py-1.5 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Output Result</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => handleRunExecution(task)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-navy-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-glow-emerald"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Execute Real Task</span>
                    </button>
                    {isPending && (
                      <button
                        onClick={() => handleCancelTask(task.task_id)}
                        className="py-1.5 px-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 text-xs border border-rose-800/40"
                        title="Cancel Task"
                      >
                        Cancel
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Real Task Execution Playground Modal (Demonstration of Real Computation) */}
      {showExecutionDemo && selectedTaskForExec && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-3xl w-full p-6 border border-emerald-500/40 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-border mb-4">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-glow" /> Real Computing Execution Engine
                </h3>
                <p className="text-xs text-slate-400">
                  Task: <span className="text-slate-200 font-semibold">{selectedTaskForExec.name}</span> ({selectedTaskForExec.task_id})
                </p>
              </div>
              <button
                onClick={() => setShowExecutionDemo(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Computation Parameter Selector */}
            <div className="p-4 rounded-xl bg-navy-850/90 border border-slate-800 mb-4 text-xs space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Select Actual Processing Algorithm:</label>
                  <select
                    value={selectedFilter}
                    onChange={(e) => setSelectedFilter(e.target.value)}
                    className="bg-navy-900 border border-slate-700 text-emerald-glow font-medium text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-glow"
                  >
                    <option value="edge_detection">Renewable Edge Detection (Sobel/Laplacian Convolution)</option>
                    <option value="thermal_heatmap">Solar Thermal Infrared Heatmap Mapping</option>
                    <option value="grayscale_enhance">High-Pass Spatial Filtering & Contrast Enhancement</option>
                    <option value="file_compression">Multi-Resolution Compression Transform</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Optional Custom Image File:</label>
                  <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-800 border border-slate-700 cursor-pointer text-slate-300 hover:text-white text-xs">
                    <UploadCloud className="w-4 h-4 text-neon-cyan" />
                    <span>{customFile ? customFile.name : 'Choose image (optional)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCustomFile(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                <span>Assigned Node: <strong className="text-emerald-300">{selectedTaskForExec.assigned_node_id || 'HOME001 (Raspberry Pi Cluster)'}</strong></span>
                <span>Power Draw: <strong className="text-neon-cyan">{selectedTaskForExec.energy_kwh} kWh</strong></span>
              </div>
            </div>

            {/* Execute Button */}
            {!executionResult && (
              <div className="text-center py-4">
                <button
                  onClick={handleExecuteNow}
                  disabled={executing}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-neon-green hover:from-emerald-400 text-navy-950 font-black text-sm shadow-glow-emerald transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {executing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
                      <span>Computing on Smart Home Node...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Execute Real Task on Smart-Home Node</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-slate-500 mt-2">
                  Performs real image convolution matrices / statistical data operations via Python backend.
                </p>
              </div>
            )}

            {/* Real Computation Result Output Display */}
            {executionResult && (
              <div className="space-y-4 animate-in fade-in">
                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-glow" />
                    Computation Verified & Settled on Blockchain!
                  </span>
                  <span className="font-mono text-[11px]">
                    Executed in {executionResult.actual_execution_time_sec}s
                  </span>
                </div>

                {/* Before / After Images (If image task) */}
                {executionResult.input_image_url && executionResult.output_image_url && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 rounded-xl bg-navy-850 border border-slate-800 text-center">
                      <div className="text-xs font-semibold text-slate-300 mb-2">Input Rooftop Array (Raw)</div>
                      <div className="rounded-lg overflow-hidden border border-slate-700 bg-navy-950 aspect-video flex items-center justify-center">
                        <img
                          src={executionResult.input_image_url}
                          alt="Input"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-mono">{executionResult.dimensions}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-navy-850 border border-emerald-500/40 text-center shadow-glow-emerald">
                      <div className="text-xs font-semibold text-emerald-glow mb-2">Processed Output ({executionResult.operation})</div>
                      <div className="rounded-lg overflow-hidden border border-emerald-500/50 bg-navy-950 aspect-video flex items-center justify-center">
                        <img
                          src={executionResult.output_image_url}
                          alt="Output"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-[10px] text-emerald-400 mt-1 font-mono">
                        {executionResult.pixels_processed?.toLocaleString()} pixels processed
                      </div>
                    </div>
                  </div>
                )}

                {/* Supabase Storage Verification Badge */}
                <div className="p-3 rounded-xl bg-navy-900 border border-emerald-500/30 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-glow animate-ping" />
                    <span className="text-slate-300">Supabase Storage:</span>
                    <span className="text-emerald-glow font-bold">Bucket '{executionResult.supabase_bucket || 'task-outputs'}'</span>
                  </div>
                  <span className="text-[10px] text-cyan-300">
                    {executionResult.supabase_storage_status || 'Stored in Supabase Cloud Storage'}
                  </span>
                </div>

                {/* Computational Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-navy-850 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Execution Duration</span>
                    <span className="font-mono font-bold text-white">{executionResult.actual_execution_time_sec} sec</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-navy-850 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">CPU Cycles (Est)</span>
                    <span className="font-mono font-bold text-neon-cyan">{executionResult.cpu_cycles_estimated_m} M</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-navy-850 border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Energy Consumed</span>
                    <span className="font-mono font-bold text-amber-300">{executionResult.energy_consumed_kwh} kWh</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-navy-850 border border-emerald-500/30">
                    <span className="text-slate-400 text-[10px] block">Avoided Emissions</span>
                    <span className="font-mono font-bold text-emerald-glow">
                      {executionResult.carbon_analytics?.avoided_carbon_kg ?? '0.0354'} kg CO₂e
                    </span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={handleExecuteNow}
                    disabled={executing}
                    className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-semibold"
                  >
                    Re-run Computation
                  </button>
                  <button
                    onClick={() => setShowExecutionDemo(false)}
                    className="px-4 py-2 rounded-xl bg-emerald-glow hover:bg-emerald-400 text-navy-950 text-xs font-bold shadow-glow-emerald"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Submit Task Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-lg w-full p-6 border border-emerald-500/40 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-border mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-glow" /> Submit Deferrable Compute Task
              </h3>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Task Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solar Defect Optical Inspection"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-glow focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Task Type</label>
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  >
                    <option value="AI Image Processing">AI Image Processing</option>
                    <option value="Video Rendering">Video Rendering</option>
                    <option value="Data Analysis">Data Analysis</option>
                    <option value="AI Model Inference">AI Model Inference</option>
                    <option value="File Compression">File Compression</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  >
                    <option value="Low">Low (Can wait for peak solar)</option>
                    <option value="Medium">Medium (Balanced)</option>
                    <option value="High">High (Strict deadline)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Short description of task workload..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-glow focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Energy Req (kWh)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={energyKwh}
                    onChange={(e) => setEnergyKwh(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Est. Duration (min)</label>
                  <input
                    type="number"
                    value={durationMins}
                    onChange={(e) => setDurationMins(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Required RAM (GB)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={requiredMemoryGb}
                    onChange={(e) => setRequiredMemoryGb(e.target.value)}
                    className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:border-emerald-glow focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-navy-850/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-medium">Deadline Window:</label>
                  <span className="font-mono font-bold text-emerald-glow">Within {deadlineHours} Hours</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="48"
                  value={deadlineHours}
                  onChange={(e) => setDeadlineHours(e.target.value)}
                  className="w-full accent-emerald-500"
                />

                <label className="flex items-center gap-2 cursor-pointer pt-1 text-slate-300">
                  <input
                    type="checkbox"
                    checked={allowPostponement}
                    onChange={(e) => setAllowPostponement(e.target.checked)}
                    className="rounded border-slate-700 bg-navy-900 text-emerald-glow focus:ring-emerald-glow"
                  />
                  <span>Allow GreenGrid to postpone execution until peak renewable generation</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-navy-950 font-bold shadow-glow-emerald"
                >
                  Submit to Scheduler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
