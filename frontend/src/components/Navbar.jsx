import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { 
  Zap, Sun, Wind, Bell, User as UserIcon, 
  LogOut, Clock, Activity, CheckCircle, ChevronDown, Sliders
} from 'lucide-react';

export const Navbar = ({ currentTab, onNavigate }) => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();

  const [energyState, setEnergyState] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [selectedHour, setSelectedHour] = useState(12);

  const fetchEnergy = async () => {
    try {
      const data = await api.getEnergyCurrent();
      setEnergyState(data);
      setSelectedHour(data.current_hour);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecentLogs = async () => {
    try {
      const logs = await api.getActivityLogs('', 5);
      setNotifications(logs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEnergy();
    fetchRecentLogs();
    const interval = setInterval(fetchEnergy, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleHourChange = async (e) => {
    const hour = parseInt(e.target.value, 10);
    setSelectedHour(hour);
    try {
      await api.setSimulatedHour(hour);
      addToast(`Simulated grid time shifted to ${hour}:00`, 'info', 'Grid Clock Updated');
      fetchEnergy();
    } catch (err) {
      addToast('Failed to update grid hour', 'error');
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-navy-900/90 backdrop-blur-md border-b border-slate-border px-4 lg:px-8 flex items-center justify-between">
      {/* Left: Branding & Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-neon-cyan p-0.5 shadow-glow-emerald">
            <div className="w-full h-full bg-navy-950 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-emerald-glow" />
            </div>
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
              <span>Green</span><span className="text-emerald-glow">Grid</span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                P2P v1.0
              </span>
            </div>
            <div className="text-[10px] text-slate-text hidden sm:block">
              Decentralized Renewable Scheduler
            </div>
          </div>
        </div>

        {/* Live Renewable Badge */}
        {energyState && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-navy-850 border border-slate-700/80 text-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-glow"></span>
            </span>
            <span className="text-slate-300">Renewable:</span>
            <span className="font-bold text-emerald-glow">{energyState.total_renewable_pct}%</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400 text-[11px]">{energyState.carbon_intensity} g CO₂/kWh</span>
          </div>
        )}

        {/* Supabase Storage Status Pill */}
        <div 
          onClick={() => onNavigate('settings')}
          className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/30 border border-emerald-500/30 text-[11px] text-emerald-300 font-mono cursor-pointer hover:bg-emerald-950/50 transition-colors"
          title="Click to view Supabase Backend Storage Settings"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-glow" />
          <span>Supabase Storage: Active</span>
        </div>

        {/* PROMINENT 3D SCADA CONTROL ROOM QUICK NAVIGATION BUTTON */}
        <button
          onClick={() => onNavigate('3d_control')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
            currentTab === '3d_control'
              ? 'bg-gradient-to-r from-emerald-500 to-neon-cyan text-navy-950 shadow-glow-emerald'
              : 'bg-navy-850 hover:bg-navy-800 text-emerald-glow border border-emerald-500/40 hover:border-emerald-400'
          }`}
          title="Open Realistic 3D SCADA Energy Control Room"
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">3D CONTROL ROOM</span>
          <span className="text-[9px] px-1 py-0.2 bg-navy-950/80 text-neon-green rounded font-mono border border-emerald-500/30">
            3D LIVE
          </span>
        </button>
      </div>

      {/* Right: Controls, Notifications & Profile */}
      <div className="flex items-center gap-3">
        {/* Interactive Time-of-Day Stepper */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-navy-850 border border-slate-border text-xs text-slate-300">
          <Clock className="w-3.5 h-3.5 text-neon-cyan" />
          <span className="text-slate-400">Sim Grid Hour:</span>
          <select
            value={selectedHour}
            onChange={handleHourChange}
            className="bg-navy-900 border border-slate-700 text-emerald-glow text-xs rounded px-1.5 py-0.5 focus:outline-none focus:border-emerald-glow font-mono font-medium"
          >
            {Array.from({ length: 24 }).map((_, h) => {
              const label = `${h % 12 === 0 ? 12 : h % 12}:00 ${h >= 12 ? 'PM' : 'AM'}`;
              return (
                <option key={h} value={h}>
                  {label} {h >= 10 && h <= 14 ? '(Peak Solar)' : h >= 1 && h <= 4 ? '(Wind Peak)' : ''}
                </option>
              );
            })}
          </select>
        </div>

        {/* Notifications Icon & Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              fetchRecentLogs();
            }}
            className="relative p-2 rounded-xl bg-navy-850 hover:bg-navy-800 border border-slate-border text-slate-300 hover:text-white transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-glow shadow-glow-emerald" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-card rounded-2xl shadow-2xl border border-slate-border p-4 z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-slate-border mb-3">
                <span className="font-semibold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-glow" /> System Notifications
                </span>
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate('activity');
                  }}
                  className="text-[11px] text-emerald-400 hover:underline"
                >
                  View All Logs
                </button>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">No recent notifications</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-navy-900/80 border border-slate-800 text-xs">
                      <div className="flex items-center justify-between text-slate-300 font-medium mb-1">
                        <span className="text-emerald-300">{n.title}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 leading-snug">{n.description}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-border">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-glow flex items-center justify-center font-bold text-xs">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-semibold text-slate-100 max-w-[130px] truncate">
              {user?.full_name || 'Participant'}
            </div>
            <div className="text-[10px] text-emerald-400">
              {user?.role || 'Home Owner'}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Log Out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors ml-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
