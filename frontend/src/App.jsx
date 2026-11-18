import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';

// Pages
import { Login } from './pages/Login';
import { ControlRoom3D } from './pages/ControlRoom3D';
import { Dashboard } from './pages/Dashboard';
import { SmartHomes } from './pages/SmartHomes';
import { ComputingTasks } from './pages/ComputingTasks';
import { RenewableEnergy } from './pages/RenewableEnergy';
import { IntelligentScheduler } from './pages/IntelligentScheduler';
import { DecentralizedNetwork } from './pages/DecentralizedNetwork';
import { BlockchainExplorer } from './pages/BlockchainExplorer';
import { GreenRewards } from './pages/GreenRewards';
import { EnergyAnalytics } from './pages/EnergyAnalytics';
import { ActivityLogs } from './pages/ActivityLogs';
import { Settings } from './pages/Settings';

const MainLayout = () => {
  const { isAuthenticated, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState('3d_control');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // 1. Initial auth loading state
  if (loading) {
    return (
      <div className="min-h-screen w-full bg-navy-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <div className="text-xs text-slate-400 font-mono">Initializing GreenGrid Node...</div>
      </div>
    );
  }

  // 2. Strict Requirement: First page seen MUST be Login if not authenticated!
  if (!isAuthenticated) {
    return <Login />;
  }

  // 3. Authenticated: Render Full Full-Stack Application Layout
  const renderActivePage = () => {
    switch (currentTab) {
      case '3d_control':
        return <ControlRoom3D onNavigate={setCurrentTab} />;
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentTab} />;
      case 'smarthomes':
        return <SmartHomes />;
      case 'tasks':
        return <ComputingTasks />;
      case 'energy':
        return <RenewableEnergy />;
      case 'scheduler':
        return <IntelligentScheduler />;
      case 'network':
        return <DecentralizedNetwork />;
      case 'blockchain':
        return <BlockchainExplorer />;
      case 'rewards':
        return <GreenRewards />;
      case 'analytics':
        return <EnergyAnalytics />;
      case 'activity':
        return <ActivityLogs />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigate={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col selection:bg-emerald-glow/30 selection:text-neon-green">
      {/* Top Navbar */}
      <Navbar currentTab={currentTab} onNavigate={setCurrentTab} />

      <div className="flex-1 flex overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        {/* Dynamic Main View Area */}
        <main
          className={
            currentTab === '3d_control'
              ? 'flex-1 p-2 sm:p-3 overflow-hidden bg-navy-950 flex flex-col'
              : 'flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-radial-glow'
          }
        >
          <div className={currentTab === '3d_control' ? 'w-full h-full flex flex-col' : 'max-w-7xl mx-auto pb-12'}>
            {renderActivePage()}
          </div>
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
