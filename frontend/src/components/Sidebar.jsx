import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Activity, LayoutDashboard, Home, Cpu, Sun, Sparkles, 
  Network, Link2, Award, BarChart3, ScrollText, 
  Settings, LogOut, ChevronLeft, ChevronRight, Zap 
} from 'lucide-react';

export const Sidebar = ({ currentTab, onSelectTab, isCollapsed, onToggleCollapse }) => {
  const { logout } = useAuth();

  const navigationItems = [
    { id: '3d_control', label: '3D SCADA Control Room', icon: Activity, isMain: true, badge: '3D LIVE' },
    { id: 'dashboard', label: 'Overview Metrics', icon: LayoutDashboard },
    { id: 'smarthomes', label: 'Smart Homes', icon: Home },
    { id: 'tasks', label: 'Computing Tasks', icon: Cpu },
    { id: 'scheduler', label: 'Intelligent Scheduler', icon: Sparkles, badge: 'AI Engine' },
    { id: 'network', label: 'Decentralized Network', icon: Network, badge: 'Instruments' },
    { id: 'energy', label: 'Renewable Energy', icon: Sun },
    { id: 'blockchain', label: 'Blockchain Explorer', icon: Link2 },
    { id: 'rewards', label: 'Green Rewards', icon: Award },
    { id: 'analytics', label: 'Energy Analytics', icon: BarChart3 },
    { id: 'activity', label: 'Activity Logs', icon: ScrollText },
    { id: 'settings', label: 'Settings & Supabase', icon: Settings },
  ];

  return (
    <aside
      className={`relative z-20 flex flex-col bg-navy-900 border-r border-slate-border transition-all duration-300 select-none ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Sidebar Header toggle button */}
      <div className="flex items-center justify-between p-4 border-b border-slate-border/80">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Navigation
            </span>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800 transition-colors mx-auto"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-500/20 to-neon-cyan/10 text-emerald-glow border border-emerald-500/40 shadow-glow-emerald'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-navy-850'
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                  isActive ? 'text-emerald-glow' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between">
                  <span className={`truncate tracking-wide ${item.isMain ? 'font-bold text-white' : ''}`}>
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      item.isMain 
                        ? 'bg-emerald-500/30 text-emerald-glow border border-emerald-500/50 animate-pulse' 
                        : 'bg-navy-800 text-slate-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Logout Item */}
      <div className="p-2 border-t border-slate-border/80">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/30 transition-all group"
          title={isCollapsed ? 'Logout' : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
          {!isCollapsed && <span className="truncate">Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};
