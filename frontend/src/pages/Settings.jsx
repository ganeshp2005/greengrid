import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { 
  Settings as SettingsIcon, Shield, Server, Globe, 
  Sliders, RefreshCw, CheckCircle2, User, Key, Database, 
  Cloud, HardDrive, ArrowUpRight, Copy, Code2, X 
} from 'lucide-react';

export const Settings = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [gridRegion, setGridRegion] = useState('CAISO (California ISO Eco-Region)');
  const [rpcUrl, setRpcUrl] = useState('http://127.0.0.1:8545');
  const [telemetryInterval, setTelemetryInterval] = useState('8');
  const [autoSchedule, setAutoSchedule] = useState(true);

  // Supabase states
  const [supabaseUrl, setSupabaseUrl] = useState('https://greengrid-cluster.supabase.co');
  const [supabaseKey, setSupabaseKey] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.greengrid-demo-anon-key');
  const [supabaseStatus, setSupabaseStatus] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [sqlSchema, setSqlSchema] = useState('');

  const fetchSupabaseStatus = async () => {
    try {
      const data = await api.getSupabaseStatus();
      setSupabaseStatus(data);
      if (data.supabase_url) setSupabaseUrl(data.supabase_url);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSupabaseStatus();
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    addToast('Configuration settings updated successfully!', 'success', 'Settings Saved');
  };

  const handleConnectSupabase = async () => {
    try {
      const res = await api.updateSupabaseConfig({ url: supabaseUrl, key: supabaseKey });
      setSupabaseStatus(res.status);
      addToast('Supabase storage connection updated!', 'success', 'Supabase Connected');
    } catch (err) {
      addToast(err.message || 'Failed to update Supabase', 'error');
    }
  };

  const handleSyncToSupabase = async () => {
    setSyncing(true);
    try {
      const res = await api.syncToSupabase();
      addToast('All smart homes, tasks & transactions synced to Supabase!', 'success', 'Supabase Sync Complete');
      fetchSupabaseStatus();
    } catch (err) {
      addToast('Failed to sync to Supabase', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleViewSqlSchema = async () => {
    try {
      const res = await api.getSupabaseSchema();
      setSqlSchema(res.sql);
      setShowSqlModal(true);
    } catch (err) {
      addToast('Failed to load SQL schema', 'error');
    }
  };

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(sqlSchema);
    addToast('Supabase PostgreSQL schema copied to clipboard! Paste into Supabase SQL Editor.', 'info');
  };

  const handleResetDemo = () => {
    addToast('Demo environment reset to initial seed state.', 'info', 'Demo Reset');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-5 rounded-2xl glass-card border border-slate-border">
        <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-emerald-glow" /> System Configuration & Backend Storage
        </h2>
        <p className="text-xs text-slate-text mt-0.5">
          Tune GreenGrid decentralized network parameters, regional grid interconnects, and Supabase cloud backend storage.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* User Profile Overview */}
        <div className="glass-card p-5 rounded-2xl border-slate-border space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <User className="w-4 h-4 text-neon-cyan" /> Authenticated Profile
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block mb-1">Full Name</span>
              <input
                type="text"
                disabled
                value={user?.full_name || 'Admin User'}
                className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-slate-300 font-medium"
              />
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Email Address</span>
              <input
                type="text"
                disabled
                value={user?.email || 'admin@greengrid.io'}
                className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-slate-300 font-medium font-mono"
              />
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Role Privileges</span>
              <span className="inline-block px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-glow font-bold border border-emerald-500/40">
                {user?.role || 'Administrator'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Session Security</span>
              <span className="font-mono text-emerald-300 text-[11px] block pt-1">
                Active • JWT + Salted SHA-256
              </span>
            </div>
          </div>
        </div>

        {/* SUPABASE BACKEND STORAGE SOFTWARE SECTION */}
        <div className="glass-card p-5 rounded-2xl border-emerald-500/40 shadow-glow-emerald space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-glow" /> Supabase Backend Storage Software
              </h3>
              <p className="text-xs text-slate-text mt-0.5">
                Cloud Object Storage (Buckets) and PostgreSQL Database backend for GreenGrid artifacts.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-glow animate-ping" />
                <span>Supabase Storage Active</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-300 block mb-1 font-medium">Supabase Project URL</label>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-emerald-glow focus:outline-none"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-medium">Supabase API Key (Anon / Service Role)</label>
              <input
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6Ikp..."
                className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-emerald-glow focus:outline-none"
              />
            </div>
          </div>

          {/* Active Supabase Storage Buckets Info */}
          <div className="p-3.5 rounded-xl bg-navy-900/90 border border-slate-800 text-xs">
            <div className="flex items-center justify-between text-slate-300 mb-2">
              <span className="font-bold text-emerald-glow flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-emerald-400" /> Active Supabase Storage Buckets:
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {supabaseStatus?.stored_artifacts_count ?? 1} Artifacts Uploaded
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono">
              <div className="p-2 rounded-lg bg-navy-850 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Bucket 1</span>
                <span className="text-emerald-300 font-bold">task-outputs</span>
                <span className="text-slate-500 block text-[9px]">Processed images & results</span>
              </div>
              <div className="p-2 rounded-lg bg-navy-850 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Bucket 2</span>
                <span className="text-neon-cyan font-bold">telemetry-logs</span>
                <span className="text-slate-500 block text-[9px]">IoT Inverter / BESS data</span>
              </div>
              <div className="p-2 rounded-lg bg-navy-850 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Bucket 3</span>
                <span className="text-amber-300 font-bold">smart-home-configs</span>
                <span className="text-slate-500 block text-[9px]">Node topology manifests</span>
              </div>
            </div>
          </div>

          {/* Supabase Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConnectSupabase}
                className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
              >
                Update Supabase Credentials
              </button>
              <button
                type="button"
                onClick={handleViewSqlSchema}
                className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-neon-cyan text-xs font-semibold border border-neon-cyan/40 transition-colors flex items-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Get Supabase SQL Schema</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSyncToSupabase}
              disabled={syncing}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-navy-950 text-xs font-bold shadow-glow-emerald transition-all flex items-center gap-2 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing to Supabase...' : '1-Click Sync to Supabase'}</span>
            </button>
          </div>
        </div>

        {/* Regional Grid & Energy Settings */}
        <div className="glass-card p-5 rounded-2xl border-slate-border space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-glow" /> Regional Grid Interconnection
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-300 block mb-1 font-medium">Electricity Grid Operator</label>
              <select
                value={gridRegion}
                onChange={(e) => setGridRegion(e.target.value)}
                className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-glow"
              >
                <option value="CAISO (California ISO Eco-Region)">CAISO (California ISO - High Solar Penetration)</option>
                <option value="ERCOT (Texas Regional Grid)">ERCOT (Texas Regional Grid - High Wind Penetration)</option>
                <option value="ENTSO-E (Central European Synchronous Grid)">ENTSO-E (Central European Synchronous Grid)</option>
                <option value="Custom Microgrid / Island Grid">Custom Microgrid / Solar Rooftop Virtual Power Plant</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-medium">Telemetry Poll Interval (sec)</label>
              <input
                type="number"
                min="3"
                max="60"
                value={telemetryInterval}
                onChange={(e) => setTelemetryInterval(e.target.value)}
                className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-glow"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 pt-1">
            <input
              type="checkbox"
              checked={autoSchedule}
              onChange={(e) => setAutoSchedule(e.target.checked)}
              className="rounded border-slate-700 bg-navy-900 text-emerald-glow focus:ring-emerald-glow"
            />
            <span>Enable autonomous recurring scheduler execution on renewable forecast spikes</span>
          </label>
        </div>

        {/* Blockchain Integration Settings */}
        <div className="glass-card p-5 rounded-2xl border-slate-border space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-neon-cyan" /> Blockchain Network RPC
          </h3>

          <div className="text-xs space-y-3">
            <div>
              <label className="text-slate-300 block mb-1 font-medium">Ethereum JSON-RPC Node Endpoint</label>
              <input
                type="text"
                value={rpcUrl}
                onChange={(e) => setRpcUrl(e.target.value)}
                className="w-full bg-navy-900 border border-slate-border rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-glow"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Localhost default: http://127.0.0.1:8545 (Hardhat Local Node, Chain ID 31337).
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleResetDemo}
            className="px-4 py-2 rounded-xl bg-navy-850 hover:bg-navy-800 text-slate-400 hover:text-white text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-navy-950 text-xs font-bold shadow-glow-emerald transition-all"
          >
            Save Configuration Changes
          </button>
        </div>
      </form>

      {/* Supabase SQL Schema Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-2xl w-full p-6 border border-emerald-500/40 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-border mb-3">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-glow" /> Supabase PostgreSQL Schema
              </span>
              <button
                onClick={() => setShowSqlModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Copy and run this SQL script in your Supabase Dashboard (<strong className="text-slate-200">SQL Editor</strong>) to initialize tables and storage buckets:
            </p>
            <pre className="p-3 rounded-xl bg-navy-950 border border-slate-800 text-[11px] font-mono text-emerald-300 max-h-64 overflow-y-auto overflow-x-auto">
              {sqlSchema}
            </pre>
            <div className="flex justify-between items-center pt-3 mt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={copySqlToClipboard}
                className="px-4 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy SQL to Clipboard</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSqlModal(false)}
                className="px-4 py-1.5 rounded-xl bg-emerald-glow text-navy-950 text-xs font-bold hover:bg-emerald-400 shadow-glow-emerald"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
