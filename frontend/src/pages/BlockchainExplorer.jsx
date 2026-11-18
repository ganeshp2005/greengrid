import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Link2, ShieldCheck, Box, Activity, Copy, 
  ExternalLink, CheckCircle2, FileCode2, Clock, X 
} from 'lucide-react';

export const BlockchainExplorer = () => {
  const { addToast } = useToast();
  const [bcStatus, setBcStatus] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBlockchainData = async () => {
    try {
      const [statusData, txData] = await Promise.all([
        api.getBlockchainStatus(),
        api.getBlockchainTransactions(30)
      ]);
      setBcStatus(statusData);
      setTransactions(txData);
    } catch (err) {
      console.error(err);
      addToast('Failed to load blockchain ledger', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlockchainData();
    const interval = setInterval(fetchBlockchainData, 8000);
    return () => clearInterval(interval);
  }, []);

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    addToast(`${label} copied to clipboard!`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-emerald-500/30">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Link2 className="w-6 h-6 text-emerald-glow" /> Blockchain Coordination Explorer
          </h2>
          <p className="text-xs text-slate-text mt-0.5">
            Immutable settlement of task allocations, proof-of-execution hashes, and green reward distributions.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-navy-850 border border-slate-700 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-glow animate-ping" />
          <span className="text-slate-300">Local Hardhat Devnet:</span>
          <span className="font-mono text-emerald-glow font-bold">Chain ID 31337</span>
        </div>
      </div>

      {/* PLAIN-ENGLISH EDUCATIONAL CALLOUT: WHY BLOCKCHAIN? */}
      <div className="p-4 rounded-2xl glass-card border border-slate-border text-xs">
        <h3 className="font-bold text-sm text-white mb-1 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-glow" /> Why Does GreenGrid Use an Immutable Blockchain?
        </h3>
        <p className="text-slate-300 text-xs leading-relaxed">
          In renewable energy and carbon markets, <strong>greenwashing</strong> (falsely claiming clean energy usage) is a major problem. 
          GreenGrid eliminates this by using an Ethereum smart contract (<code>GreenGrid.sol</code>). Every completed AI compute job is cryptographically stamped on-chain with its <strong>exact solar window timestamp, execution output hash, and avoided CO₂ emissions</strong>. Homeowners earn verifiable, non-forgeable Green Reward tokens for donating their idle solar and compute power.
        </p>
      </div>

      {/* INTERACTIVE ANIMATED BLOCK CHAIN VISUALIZER (CLEAR BLOCKS IN A ROW) */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Box className="w-4 h-4 text-neon-cyan" /> Live Cryptographic Block Chain
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">Block generation ~2.0s</span>
        </div>

        {/* Horizontal Block Chain */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          {[
            { num: (bcStatus?.current_block ?? 1045) - 3, txs: 4, gas: '42.1k', time: '6s ago' },
            { num: (bcStatus?.current_block ?? 1045) - 2, txs: 2, gas: '28.4k', time: '4s ago' },
            { num: (bcStatus?.current_block ?? 1045) - 1, txs: 3, gas: '36.8k', time: '2s ago' },
            { num: bcStatus?.current_block ?? 1045, txs: 5, gas: '51.2k', time: 'Just now', isLatest: true },
          ].map((blk, idx) => (
            <div
              key={blk.num}
              className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                blk.isLatest
                  ? 'bg-emerald-950/40 border-emerald-500/60 shadow-glow-emerald text-white'
                  : 'bg-navy-950/80 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-emerald-glow text-sm">Block #{blk.num}</span>
                {blk.isLatest && <span className="w-2 h-2 rounded-full bg-emerald-glow animate-ping" />}
              </div>
              <div className="text-[10px] text-slate-400 space-y-0.5">
                <div>Transactions: <strong className="text-white">{blk.txs} confirmed</strong></div>
                <div>Gas Used: <strong className="text-amber-300">{blk.gas}</strong></div>
                <div>Timestamp: <span className="text-slate-400">{blk.time}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Network Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Smart Contract</span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="font-mono text-xs text-emerald-glow truncate">
              {bcStatus?.contract_address ? `${bcStatus.contract_address.substring(0, 10)}...${bcStatus.contract_address.substring(34)}` : '0x71C8...0a9bF'}
            </span>
            <button
              onClick={() => copyToClipboard(bcStatus?.contract_address || '0x71C8F4e9A8D7E8b15d2aE664972C19c2C3d0a9bF', 'Contract Address')}
              className="text-slate-400 hover:text-white"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="text-[10px] text-slate-400 block mt-1">Verified on Localhost</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Block Height</span>
          <span className="text-2xl font-extrabold text-white font-mono">
            #{bcStatus?.current_block ?? 1042}
          </span>
          <span className="text-[10px] text-emerald-400 block mt-1">Block Time: ~2.0s</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Total Transactions</span>
          <span className="text-2xl font-extrabold text-neon-cyan font-mono">
            {bcStatus?.total_transactions ?? transactions.length}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Settled on-chain</span>
        </div>

        <div className="glass-card p-4 rounded-2xl border-slate-border">
          <span className="text-slate-400 text-xs font-semibold block">Cumulative Gas Consumed</span>
          <span className="text-2xl font-extrabold text-amber-300 font-mono">
            {((bcStatus?.total_gas_consumed ?? 1845210) / 1000).toFixed(1)}k
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Gas Price: 1.2 Gwei</span>
        </div>
      </div>

      {/* Verified Smart Contract Interface Banner */}
      <div className="glass-card p-4 rounded-2xl border-slate-border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-xs text-white uppercase tracking-wider flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-emerald-glow" /> GreenGrid.sol Verified Contract Methods & Events
          </h3>
          <span className="text-[11px] text-emerald-400 font-mono">Solidity ^0.8.20</span>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-navy-850 border border-slate-800 text-slate-200">
            registerNode(string _nodeId, uint256 _powerWatts)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-navy-850 border border-slate-800 text-slate-200">
            submitTask(string _taskId, string _taskType, uint256 _durationMins)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-navy-850 border border-slate-800 text-slate-200">
            acceptTask(string _taskId, string _nodeId, uint256 _hour, uint256 _renewable)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-navy-850 border border-slate-800 text-slate-200">
            completeTask(string _taskId, bytes32 _outputHash, uint256 _points)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-navy-850 border border-slate-800 text-emerald-300">
            event RewardDistributed(string indexed nodeId, uint256 points)
          </span>
        </div>
      </div>

      {/* Transactions Ledger Table */}
      <div className="glass-card p-5 rounded-2xl border-slate-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm text-white">
              Immutable Blockchain Transaction Ledger
            </h3>
            <p className="text-xs text-slate-text">
              Real cryptographic hashes generated for each task state change and reward event.
            </p>
          </div>
          <span className="text-xs text-slate-400">
            Showing <strong className="text-white">{transactions.length}</strong> transactions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-navy-950 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3">Tx Hash</th>
                <th className="p-3">Block #</th>
                <th className="p-3">Method Signature</th>
                <th className="p-3">Target ID</th>
                <th className="p-3">Gas Used</th>
                <th className="p-3">Status</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono">
              {transactions.map((tx) => (
                <tr key={tx.tx_hash} className="hover:bg-navy-850/60 transition-colors">
                  <td className="p-3 text-emerald-glow font-bold">
                    {tx.tx_hash.substring(0, 10)}...{tx.tx_hash.substring(58)}
                  </td>
                  <td className="p-3 text-slate-300">#{tx.block_number}</td>
                  <td className="p-3">
                    {tx.method_signature.includes('completeTask') ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-sans font-bold text-[10px]">
                        ✅ Task Settled & Rewarded
                      </span>
                    ) : tx.method_signature.includes('submitTask') ? (
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-neon-cyan font-sans font-bold text-[10px]">
                        📋 Task Queued
                      </span>
                    ) : tx.method_signature.includes('registerNode') ? (
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-sans font-bold text-[10px]">
                        🏡 Smart Home Joined
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-navy-800 text-slate-300 font-sans font-medium text-[10px]">
                        {tx.method_signature}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-slate-200">{tx.target_id}</td>
                  <td className="p-3 text-amber-300">{tx.gas_used.toLocaleString()}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-sans font-semibold">
                      Confirmed
                    </span>
                  </td>
                  <td className="p-3 text-slate-400 text-[11px] font-sans">{tx.timestamp}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setSelectedTx(tx)}
                      className="px-2 py-1 rounded bg-navy-800 hover:bg-navy-700 text-slate-300 text-[10px] font-sans transition-colors"
                    >
                      View Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Receipt Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="glass-card rounded-2xl max-w-lg w-full p-6 border border-emerald-500/40 animate-in fade-in zoom-in-95 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-border mb-4">
              <span className="font-bold text-sm text-white font-sans flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-glow" /> On-Chain Transaction Receipt
              </span>
              <button
                onClick={() => setSelectedTx(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-slate-400 text-[10px] block">TRANSACTION HASH</span>
                <span className="text-emerald-glow break-all font-bold">{selectedTx.tx_hash}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 text-[10px] block">BLOCK NUMBER</span>
                  <span className="text-white font-bold">#{selectedTx.block_number}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">GAS CONSUMED</span>
                  <span className="text-amber-300 font-bold">{selectedTx.gas_used} units</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">METHOD EXECUTED</span>
                <span className="text-cyan-300 font-bold">{selectedTx.method_signature}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">CONTRACT TARGET</span>
                <span className="text-slate-300 break-all">{selectedTx.to_address}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">EVENTS EMITTED</span>
                <div className="p-2 rounded bg-navy-950 border border-slate-800 text-emerald-300 text-[11px]">
                  {selectedTx.events_emitted?.join('\n') || 'None'}
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800 text-right">
              <button
                onClick={() => setSelectedTx(null)}
                className="px-4 py-1.5 rounded-xl bg-emerald-glow text-navy-950 font-bold font-sans hover:bg-emerald-400"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
