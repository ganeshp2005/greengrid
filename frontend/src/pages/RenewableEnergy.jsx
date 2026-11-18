import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Sun, Wind, Zap, Leaf, Clock, ArrowUpRight, 
  Activity, Sliders, AlertCircle, Compass, ThermometerSun 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, ComposedChart 
} from 'recharts';

export const RenewableEnergy = () => {
  const { addToast } = useToast();
  const [currentEnergy, setCurrentEnergy] = useState(null);
  const [historyProfile, setHistoryProfile] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [activeTab, setActiveTab] = useState('hourly'); // 'hourly' or 'carbon'
  const [simHour, setSimHour] = useState(12);

  const fetchEnergyData = async () => {
    try {
      const [curr, hist, fcast] = await Promise.all([
        api.getEnergyCurrent(),
        api.getEnergyHistory(),
        api.getEnergyForecast(24)
      ]);
      setCurrentEnergy(curr);
      setHistoryProfile(hist);
      setForecast(fcast);
      setSimHour(curr.current_hour);
    } catch (err) {
      console.error(err);
      addToast('Failed to load renewable energy data', 'error');
    }
  };

  useEffect(() => {
    fetchEnergyData();
    const interval = setInterval(fetchEnergyData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSimHourChange = async (newHour) => {
    setSimHour(newHour);
    try {
      await api.setSimulatedHour(newHour);
      addToast(`Grid time shifted to ${newHour}:00`, 'info', 'Grid Clock Synchronized');
      fetchEnergyData();
    } catch (err) {
      addToast('Error setting simulated hour', 'error');
    }
  };

  // Filter peak green windows
  const greenWindows = historyProfile.filter((h) => h.is_green_window);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-emerald-500/30">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Sun className="w-6 h-6 text-amber-400" /> Renewable Energy Monitoring & Forecasting
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Real-time renewable solar & wind generation curves and grid marginal carbon intensity.
          </p>
        </div>

        {/* Time Simulator Stepper */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-navy-850 border border-slate-700 text-xs">
          <Clock className="w-4 h-4 text-neon-cyan shrink-0" />
          <span className="text-slate-300 font-medium">Grid Time:</span>
          <select
            value={simHour}
            onChange={(e) => handleSimHourChange(parseInt(e.target.value, 10))}
            className="bg-navy-900 border border-slate-600 rounded px-2 py-1 text-emerald-glow font-mono font-bold focus:outline-none focus:border-emerald-glow"
          >
            {Array.from({ length: 24 }).map((_, h) => (
              <option key={h} value={h}>
                {h % 12 === 0 ? 12 : h % 12}:00 {h >= 12 ? 'PM' : 'AM'} {h >= 10 && h <= 14 ? '★ PEAK SOLAR' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Energy Live Gauge Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Solar */}
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Solar Availability</span>
            <Sun className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400">
            {currentEnergy?.solar_pct ?? 98}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Radiation: {currentEnergy?.solar_radiation_w_m2 ?? 850} W/m²
          </div>
        </div>

        {/* Wind */}
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Wind Generation</span>
            <Wind className="w-4 h-4 text-neon-cyan" />
          </div>
          <div className="text-2xl font-extrabold text-neon-cyan">
            {currentEnergy?.wind_pct ?? 24}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Coastal Turbines: Active
          </div>
        </div>

        {/* Total Renewable */}
        <div className="glass-card p-4 rounded-2xl border-emerald-500/40 shadow-glow-emerald">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Renewable Mix</span>
            <Leaf className="w-4 h-4 text-emerald-glow" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-glow">
            {currentEnergy?.total_renewable_pct ?? 72.1}%
          </div>
          <div className="text-[11px] text-emerald-300 mt-1 font-medium">
            Fossil share: {currentEnergy?.fossil_pct ?? 27.9}%
          </div>
        </div>

        {/* Carbon Intensity */}
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Grid Carbon Intensity</span>
            <Activity className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {currentEnergy?.carbon_intensity ?? 125} <span className="text-xs font-normal text-slate-400">g CO₂/kWh</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Status: Clean Green Window
          </div>
        </div>
      </div>

      {/* Main 24-Hour Composed Chart */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-glow" /> 24-Hour Renewable Generation & Carbon Intensity Curve
            </h3>
            <p className="text-xs text-slate-text">
              Notice how carbon intensity (red dashed line) plummets during peak solar hours (11:00 AM - 02:00 PM).
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px]">
              Simulated Forecast Data
            </span>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={historyProfile} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="solarArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="windArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#20D9F5" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#20D9F5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#627792" fontSize={11} tickLine={false} />
              <YAxis yAxisId="pct" stroke="#627792" fontSize={11} tickLine={false} domain={[0, 100]} label={{ value: 'Renewable %', angle: -90, position: 'insideLeft', fill: '#627792', fontSize: 10 }} />
              <YAxis yAxisId="carbon" orientation="right" stroke="#EF4444" fontSize={11} tickLine={false} domain={[0, 550]} label={{ value: 'g CO2e/kWh', angle: 90, position: 'insideRight', fill: '#EF4444', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0B1728', borderColor: '#1F334E', borderRadius: '12px', fontSize: '11px' }}
              />
              <Area yAxisId="pct" type="monotone" dataKey="solar" name="Solar Availability %" stroke="#F59E0B" fill="url(#solarArea)" />
              <Area yAxisId="pct" type="monotone" dataKey="wind" name="Wind Generation %" stroke="#20D9F5" fill="url(#windArea)" />
              <Line yAxisId="pct" type="monotone" dataKey="total_renewable_pct" name="Total Renewable %" stroke="#00D68F" strokeWidth={3} dot={{ r: 3 }} />
              <Line yAxisId="carbon" type="monotone" dataKey="carbon_intensity" name="Carbon Intensity (g/kWh)" stroke="#EF4444" strokeWidth={2} strokeDasharray="4 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 pt-3 border-t border-slate-border text-xs">
          <span className="flex items-center gap-1.5 text-amber-300">
            <span className="w-3 h-3 rounded-full bg-amber-400" /> Solar Photovoltaic
          </span>
          <span className="flex items-center gap-1.5 text-neon-cyan">
            <span className="w-3 h-3 rounded-full bg-neon-cyan" /> Wind Turbine
          </span>
          <span className="flex items-center gap-1.5 text-emerald-glow font-bold">
            <span className="w-3 h-3 rounded-full bg-emerald-glow" /> Total Renewable Mix
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-3 h-0.5 bg-rose-500" /> Grid Carbon Intensity (g/kWh)
          </span>
        </div>
      </div>

      {/* Recommended Best Execution Windows Cards */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <h3 className="font-bold text-sm text-white mb-2 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-glow" /> Identified Best Renewable Execution Windows
        </h3>
        <p className="text-xs text-slate-text mb-4">
          The GreenGrid algorithm prioritizes deferring queued computational batches into these time slots:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {greenWindows.slice(0, 4).map((w, idx) => (
            <div key={w.hour} className="p-3.5 rounded-xl bg-navy-850 border border-emerald-500/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-500/20 text-emerald-300 font-mono text-[10px] px-2 py-0.5 rounded-bl">
                Rank #{idx + 1}
              </div>
              <div className="font-bold text-base text-white font-mono">{w.time}</div>
              <div className="text-xs text-emerald-glow font-semibold mt-1">
                {w.total_renewable_pct}% Clean Energy
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Solar {w.solar}% • Wind {w.wind}%
              </div>
              <div className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                Carbon: <strong className="text-slate-200">{w.carbon_intensity} g/kWh</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <h3 className="font-bold text-sm text-white mb-3">
          Simulated Hourly Grid Energy Matrix
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-navy-950 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-2.5">Time</th>
                <th className="p-2.5">Solar Avail (%)</th>
                <th className="p-2.5">Wind Avail (%)</th>
                <th className="p-2.5">Total Renewable (%)</th>
                <th className="p-2.5">Carbon Intensity</th>
                <th className="p-2.5">Scheduler Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {historyProfile.map((row) => (
                <tr key={row.hour} className={row.hour === simHour ? 'bg-emerald-950/30' : 'hover:bg-navy-850/50'}>
                  <td className="p-2.5 font-mono font-semibold text-white">
                    {row.time} {row.hour === simHour ? '(Current)' : ''}
                  </td>
                  <td className="p-2.5 text-amber-300 font-mono">{row.solar}%</td>
                  <td className="p-2.5 text-neon-cyan font-mono">{row.wind}%</td>
                  <td className="p-2.5 text-emerald-glow font-mono font-bold">{row.total_renewable_pct}%</td>
                  <td className="p-2.5 text-slate-300 font-mono">{row.carbon_intensity} g/kWh</td>
                  <td className="p-2.5">
                    {row.is_green_window ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-[10px]">
                        ★ Optimal Green Slot
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[10px]">Standard / Defer</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
