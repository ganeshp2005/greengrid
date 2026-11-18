import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  ScrollText, Filter, Search, CheckCircle2, 
  AlertTriangle, Info, XCircle, RefreshCw, Clock 
} from 'lucide-react';

export const ActivityLogs = () => {
  const { addToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const data = await api.getActivityLogs(categoryFilter === 'All' ? '' : categoryFilter, 60);
      setLogs(data);
    } catch (err) {
      console.error(err);
      addToast('Failed to load activity logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 8000);
    return () => clearInterval(interval);
  }, [categoryFilter]);

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.title.toLowerCase().includes(q) ||
      log.description.toLowerCase().includes(q) ||
      log.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-slate-border">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-neon-cyan" /> System Activity & Audit Trail
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Immutable log stream of task transitions, scheduling events, node heartbeats, and blockchain confirmations.
          </p>
        </div>

        <button
          onClick={() => { setLoading(true); fetchLogs(); }}
          className="p-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
          title="Refresh Logs"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-2xl border-slate-border flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Buttons */}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-semibold mr-1">Category:</span>
          {['All', 'Task', 'Scheduler', 'Node', 'Blockchain', 'Energy', 'Auth'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                categoryFilter === cat
                  ? 'bg-emerald-500/20 text-emerald-glow border border-emerald-500/40 shadow-glow-emerald'
                  : 'text-slate-400 hover:text-white hover:bg-navy-850'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search event logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-navy-900 border border-slate-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-glow"
          />
        </div>
      </div>

      {/* Logs Feed */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <div className="space-y-3">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No matching activity logs found.
            </div>
          ) : (
            filteredLogs.map((log) => {
              let Icon = Info;
              let iconColor = 'text-neon-cyan';
              let badgeBg = 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';

              if (log.severity === 'success') {
                Icon = CheckCircle2;
                iconColor = 'text-emerald-glow';
                badgeBg = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
              } else if (log.severity === 'warning') {
                Icon = AlertTriangle;
                iconColor = 'text-amber-400';
                badgeBg = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
              } else if (log.severity === 'error') {
                Icon = XCircle;
                iconColor = 'text-rose-400';
                badgeBg = 'bg-rose-500/15 text-rose-300 border-rose-500/30';
              }

              return (
                <div
                  key={log.id}
                  className="p-3.5 rounded-xl bg-navy-850/80 border border-slate-800 flex items-start gap-3.5 hover:border-slate-700 transition-colors"
                >
                  <div className={`mt-0.5 p-1.5 rounded-lg bg-navy-900 border border-slate-700/60 ${iconColor}`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white">{log.title}</span>
                        <span className={`px-2 py-0.2 rounded text-[10px] font-mono border ${badgeBg}`}>
                          {log.category}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">
                      {log.description}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
