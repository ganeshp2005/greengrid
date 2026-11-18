import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LoginBackground3D } from '../components/3d/LoginBackground3D';
import { 
  Zap, Sun, Wind, Lock, Mail, Eye, EyeOff, User, 
  ShieldCheck, ArrowRight, Sparkles, CheckCircle2, AlertCircle 
} from 'lucide-react';

export const Login = () => {
  const { login, register } = useAuth();
  const { addToast } = useToast();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Home Owner');
  const [errorMessage, setErrorMessage] = useState('');

  // Auto fill demo account
  const handleQuickDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setIsRegisterMode(false);
    setErrorMessage('');
    addToast(`Demo credentials populated: ${demoEmail}`, 'info', 'Credentials Loaded');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Please provide both email and password.');
      return;
    }

    if (isRegisterMode) {
      if (!fullName) {
        setErrorMessage('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
    }

    setLoading(true);
    try {
      if (isRegisterMode) {
        await register({
          full_name: fullName,
          email,
          password,
          confirm_password: confirmPassword,
          role,
        });
        addToast('Account registered successfully! Welcome to GreenGrid.', 'success', 'Welcome');
      } else {
        await login(email, password);
        addToast('Authentication successful. Welcome to GreenGrid!', 'success', 'Logged In');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please check credentials.');
      addToast(err.message || 'Authentication error occurred', 'error', 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-navy-950 overflow-hidden select-none">
      {/* REALISTIC 3D SMART HOME & WIND TURBINES BACKGROUND */}
      <LoginBackground3D />

      {/* Background Animated Gradient Mesh & Particles */}
      <div className="absolute inset-0 bg-radial-glow opacity-60 pointer-events-none" />
      
      {/* Subtle Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />

      {/* Floating Animated Energy Orbs */}
      <div className="absolute top-1/4 left-1/5 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl animate-float pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/5 w-96 h-96 bg-neon-cyan/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
      <div className="absolute top-10 right-1/3 w-64 h-64 bg-emerald-400/5 rounded-full blur-2xl pointer-events-none" />

      {/* Decorative Floating Energy Icons */}
      <div className="absolute top-12 left-16 hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-900/60 border border-emerald-500/20 text-emerald-300 text-xs shadow-glow-emerald animate-float">
        <Sun className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '20s' }} />
        <span>Solar PV Active: 98% Peak</span>
      </div>

      <div className="absolute bottom-16 right-20 hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-900/60 border border-cyan-500/20 text-cyan-300 text-xs shadow-glow-cyan animate-pulse">
        <Wind className="w-4 h-4 text-neon-cyan" />
        <span>Wind Turbine Grid: 64% Available</span>
      </div>

      {/* Main Login Card Container */}
      <div className="relative z-10 w-full max-w-xl">
        <div className="glass-card rounded-2xl shadow-2xl p-6 sm:p-8 border border-slate-border/80 backdrop-blur-xl">
          {/* GreenGrid Brand Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-400 to-neon-cyan p-0.5 shadow-glow-emerald mb-3">
              <div className="w-full h-full bg-navy-950 rounded-2xl flex items-center justify-center">
                <Zap className="w-7 h-7 text-emerald-glow" />
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
              Green<span className="text-emerald-glow">Grid</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-text mt-1 max-w-md mx-auto">
              Decentralized Renewable Energy-Aware Smart Home Computing Scheduler
            </p>
          </div>

          {/* Quick Demo Credentials Panel */}
          <div className="mb-6 p-3.5 rounded-xl bg-navy-900/80 border border-emerald-500/25">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-glow mb-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-neon-green" /> Seeded Demo Accounts (1-Click Fill)
              </span>
              <span className="text-[10px] text-slate-dim uppercase tracking-wider">Ready for testing</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickDemoFill('admin@greengrid.io', 'GreenGrid2025!')}
                className="flex items-center justify-between p-2 rounded-lg bg-navy-800/80 hover:bg-emerald-950/40 border border-slate-700/60 hover:border-emerald-500/50 transition-all text-left group"
              >
                <div>
                  <div className="font-semibold text-slate-200 group-hover:text-emerald-300">Admin Account</div>
                  <div className="text-[11px] text-slate-400">admin@greengrid.io</div>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">Fill</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoFill('homeowner@greengrid.io', 'HomeOwner2025!')}
                className="flex items-center justify-between p-2 rounded-lg bg-navy-800/80 hover:bg-cyan-950/40 border border-slate-700/60 hover:border-cyan-500/50 transition-all text-left group"
              >
                <div>
                  <div className="font-semibold text-slate-200 group-hover:text-cyan-300">Home Owner</div>
                  <div className="text-[11px] text-slate-400">homeowner@greengrid.io</div>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">Fill</span>
              </button>
            </div>
          </div>

          {/* Tab Selector: Login vs Register */}
          <div className="flex border-b border-slate-border mb-6">
            <button
              type="button"
              onClick={() => { setIsRegisterMode(false); setErrorMessage(''); }}
              className={`flex-1 pb-3 text-sm font-semibold transition-colors relative ${
                !isRegisterMode ? 'text-emerald-glow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In to GreenGrid
              {!isRegisterMode && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-neon-cyan shadow-glow-emerald" />
              )}
            </button>
            <button
              type="button"
              onClick={() => { setIsRegisterMode(true); setErrorMessage(''); }}
              className={`flex-1 pb-3 text-sm font-semibold transition-colors relative ${
                isRegisterMode ? 'text-emerald-glow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Register New Smart Home
              {isRegisterMode && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-neon-cyan shadow-glow-emerald" />
              )}
            </button>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegisterMode && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Alex Mercer"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-navy-900/90 border border-slate-border rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-glow focus:ring-1 focus:ring-emerald-glow transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">User Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-navy-900/90 border border-slate-border rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-glow focus:ring-1 focus:ring-emerald-glow"
                  >
                    <option value="Home Owner">Home Owner (Smart Node Participant)</option>
                    <option value="Administrator">Administrator (Grid Coordinator)</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="your.email@greengrid.io"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-navy-900/90 border border-slate-border rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-glow focus:ring-1 focus:ring-emerald-glow transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-navy-900/90 border border-slate-border rounded-xl pl-9 pr-10 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-glow focus:ring-1 focus:ring-emerald-glow transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRegisterMode && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-navy-900/90 border border-slate-border rounded-xl pl-9 pr-10 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-glow focus:ring-1 focus:ring-emerald-glow transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {!isRegisterMode && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-700 bg-navy-900 text-emerald-glow focus:ring-emerald-glow focus:ring-offset-navy-950"
                  />
                  <span>Remember session</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-neon-green text-navy-950 font-bold text-sm shadow-glow-emerald transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>{isRegisterMode ? 'Complete Registration' : 'Authenticate & Enter GreenGrid'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div className="mt-6 pt-4 border-t border-slate-border/60 text-center text-[11px] text-slate-dim flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-glow" />
            <span>Secured via SHA-256 Auth & Local EVM Blockchain Settlement</span>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-sm w-full p-6 border border-emerald-500/40 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-glow flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Reset Password</h3>
            <p className="text-xs text-slate-text mb-4 leading-relaxed">
              In this hackathon prototype environment, credentials are authenticated locally. You can use the seeded demo accounts directly or register any new user account instantly.
            </p>
            <div className="p-2.5 rounded-lg bg-navy-900 border border-slate-700 text-xs font-mono text-emerald-300 mb-4">
              Password: GreenGrid2025!
            </div>
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="w-full py-2 rounded-xl bg-emerald-glow text-navy-950 font-semibold text-xs hover:bg-emerald-400 transition-all"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
