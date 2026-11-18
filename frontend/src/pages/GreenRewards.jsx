import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Award, Trophy, Star, Zap, Gift, 
  ArrowUpRight, CheckCircle2, Shield, Sparkles, Clock, X 
} from 'lucide-react';

export const GreenRewards = () => {
  const { addToast } = useToast();
  const [leaderboard, setLeaderboard] = useState([]);
  const [rewardsHistory, setRewardsHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [selectedHomeForRedeem, setSelectedHomeForRedeem] = useState(null);

  const fetchRewards = async () => {
    try {
      const [boardData, historyData] = await Promise.all([
        api.getRewardsLeaderboard(),
        api.getRewards()
      ]);
      setLeaderboard(boardData);
      setRewardsHistory(historyData);
    } catch (err) {
      console.error(err);
      addToast('Failed to load green rewards data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
    const interval = setInterval(fetchRewards, 8000);
    return () => clearInterval(interval);
  }, []);

  const totalPointsAcrossGrid = leaderboard.reduce((acc, n) => acc + (n.green_points || 0), 0);
  const totalTasksAcrossGrid = leaderboard.reduce((acc, n) => acc + (n.total_tasks_completed || 0), 0);

  const handleOpenRedeem = (node) => {
    setSelectedHomeForRedeem(node);
    setShowRedeemModal(true);
  };

  const handleConfirmRedeem = () => {
    addToast(`Successfully requested 100 kWh Solar Grid Credit for ${selectedHomeForRedeem?.home_name}!`, 'success', 'Points Redeemed');
    setShowRedeemModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-amber-500/30">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-400" /> Green Reward Points & Token Economy
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Incentivizing smart-home owners who supply idle compute capacity strictly during peak renewable solar & wind periods.
          </p>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-navy-850 border border-slate-700 text-xs">
          <Star className="w-4 h-4 text-amber-400" />
          <span className="text-slate-300">Reward Rate:</span>
          <span className="font-bold text-emerald-glow font-mono">+10 Base + Solar Alignment Bonus</span>
        </div>
      </div>

      {/* Rewards Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Total Points Minted</span>
          <span className="text-2xl font-extrabold text-amber-300 font-mono">
            {totalPointsAcrossGrid.toLocaleString()} pts
          </span>
          <span className="text-[10px] text-emerald-400 block mt-1">Backed by Avoided Carbon</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Total Compute Jobs Contributed</span>
          <span className="text-2xl font-extrabold text-white font-mono">
            {totalTasksAcrossGrid} Tasks
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Across 4 Smart Homes</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Average Yield / Task</span>
          <span className="text-2xl font-extrabold text-neon-cyan font-mono">
            ~24.8 pts
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Including Peak Solar Multiplier</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border-emerald-500/30 shadow-glow-emerald">
          <span className="text-slate-400 text-xs font-semibold block">Top Contributing Home</span>
          <span className="text-xl font-extrabold text-emerald-glow truncate block">
            {leaderboard[0]?.home_name || 'Home C (Windy Peak)'}
          </span>
          <span className="text-[10px] text-slate-300 block mt-1">
            ★ {leaderboard[0]?.green_points || 790} points earned
          </span>
        </div>
      </div>

      {/* Leaderboard Table & Rewards Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard (2 Columns) */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border-slate-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" /> Smart Home Contribution Leaderboard
              </h3>
              <p className="text-xs text-slate-text">Ranked by total green points earned through deferrable compute.</p>
            </div>
          </div>

          <div className="space-y-3">
            {leaderboard.map((node, index) => {
              const isFirst = index === 0;
              const isSecond = index === 1;
              const isThird = index === 2;

              let rankBadge = (
                <div className="w-8 h-8 rounded-full bg-navy-800 text-slate-400 flex items-center justify-center font-bold text-xs font-mono">
                  #{index + 1}
                </div>
              );

              if (isFirst) {
                rankBadge = (
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 flex items-center justify-center font-bold text-xs shadow-lg shadow-amber-900/40">
                    🥇
                  </div>
                );
              } else if (isSecond) {
                rankBadge = (
                  <div className="w-8 h-8 rounded-full bg-slate-400/20 text-slate-200 border border-slate-400/50 flex items-center justify-center font-bold text-xs">
                    🥈
                  </div>
                );
              } else if (isThird) {
                rankBadge = (
                  <div className="w-8 h-8 rounded-full bg-amber-700/20 text-amber-500 border border-amber-700/50 flex items-center justify-center font-bold text-xs">
                    🥉
                  </div>
                );
              }

              return (
                <div
                  key={node.node_id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${
                    isFirst ? 'bg-amber-950/15 border-amber-500/30' : 'bg-navy-850/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {rankBadge}
                    <div>
                      <div className="font-bold text-xs text-white flex items-center gap-2">
                        <span>{node.home_name}</span>
                        <span className="font-mono text-[10px] text-slate-400">({node.node_id})</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {node.owner_name} • {node.device_type} • {node.total_tasks_completed} tasks completed
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-base font-extrabold font-mono text-amber-300">
                        ★ {node.green_points}
                      </div>
                      <div className="text-[10px] text-slate-400">Green Points</div>
                    </div>

                    <button
                      onClick={() => handleOpenRedeem(node)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold border border-emerald-500/30 transition-colors"
                    >
                      Redeem
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reward Distribution Formula & Rules (1 Column) */}
        <div className="glass-card p-5 rounded-2xl border-slate-border flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-glow" /> Reward Incentive Rules
              </h3>
              <p className="text-xs text-slate-text mt-0.5">How points are calculated and credited on-chain.</p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-navy-850 border border-slate-800">
                <span className="font-bold text-emerald-glow block mb-0.5">+10 Points: Base Task Completion</span>
                <span className="text-[11px] text-slate-400 leading-snug block">
                  Awarded immediately upon verified execution output hashing.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-navy-850 border border-slate-800">
                <span className="font-bold text-amber-300 block mb-0.5">+15 Points: Peak Solar Multiplier</span>
                <span className="text-[11px] text-slate-400 leading-snug block">
                  Bonus for jobs scheduled during windows where renewable percentage &gt; 85%.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-navy-850 border border-slate-800">
                <span className="font-bold text-neon-cyan block mb-0.5">+50 Points: Node Genesis Staking</span>
                <span className="text-[11px] text-slate-400 leading-snug block">
                  One-time welcome reward upon joining the P2P mesh network.
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400">
            Redeemable for local municipal utility grid bill offsets or EV solar charge credits.
          </div>
        </div>
      </div>

      {/* Rewards History Table */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-neon-cyan" /> Recent Green Point Grant Transactions
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-navy-950 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-2.5">Node ID</th>
                <th className="p-2.5">Reward Amount</th>
                <th className="p-2.5">Reason / Contribution</th>
                <th className="p-2.5">Associated Task</th>
                <th className="p-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {rewardsHistory.map((r) => (
                <tr key={r.id} className="hover:bg-navy-850/50">
                  <td className="p-2.5 font-mono font-bold text-white">{r.node_id}</td>
                  <td className="p-2.5 font-mono font-bold text-amber-300">+{r.points} pts</td>
                  <td className="p-2.5 text-slate-300">{r.reason}</td>
                  <td className="p-2.5 font-mono text-emerald-glow">{r.task_id || 'Network Staking'}</td>
                  <td className="p-2.5 text-slate-400 font-mono text-[11px]">
                    {new Date(r.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Redeem Credits Modal */}
      {showRedeemModal && selectedHomeForRedeem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-sm w-full p-6 border border-emerald-500/40 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3">
              <Gift className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Redeem Solar Grid Credits</h3>
            <p className="text-xs text-slate-text mb-4 leading-relaxed">
              Convert green reward points earned by <strong className="text-white">{selectedHomeForRedeem.home_name}</strong> into municipal renewable electricity bill discounts.
            </p>
            <div className="p-3 rounded-xl bg-navy-900 border border-slate-700 text-xs font-mono mb-4 text-left space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Available Balance:</span>
                <span className="text-amber-300 font-bold">★ {selectedHomeForRedeem.green_points} pts</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Cost:</span>
                <span className="text-white">250 pts</span>
              </div>
              <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                <span>Benefit:</span>
                <span className="text-emerald-glow font-bold">100 kWh Off-Peak Credit</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowRedeemModal(false)}
                className="flex-1 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRedeem}
                className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-navy-950 text-xs font-bold shadow-glow-emerald"
              >
                Confirm Redemption
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
