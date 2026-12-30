import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Crown, Diamond, Hourglass, Link2, Lock, TrendingUp, Zap } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

export const RankAchievement: React.FC = () => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get('/ranks').then((res) => setData(res.data));
  }, []);

  if (!data) {
    return (
      <Layout>
        <div className="py-16 text-center text-sm text-slate-400">Loading Rank Rewards...</div>
      </Layout>
    );
  }

  const { summary, ranks } = data;
  const nextRank = ranks.find((r: any) => r.is_next) || ranks[ranks.length - 1];
  const pairsNeeded = Math.max(0, (nextRank?.pairs_required || 0) - (summary?.total_pairs || 0));

  return (
    <Layout>
      <div className="space-y-5 animate-fade-up">
        {/* Top Banner */}
        <div className="ultra-glass-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-[#37d4c7] to-blue-400 bg-clip-text text-transparent">
                Rank Rewards
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Track your rank progression and earn premium rewards
              </p>
            </div>
          </div>

          <span className="teal-pill-btn rounded-full px-5 py-2 text-xs font-extrabold uppercase tracking-wider">
            {summary?.total_ranks ?? 16} RANK REWARDS
          </span>
        </div>

        {/* 4 Leg & Pair Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ultra-glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
                <ArrowLeft className="w-5 h-5" />
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300">LEG 1</span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Left Side User</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">{summary?.left_users ?? 0}</div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                Total users <Zap className="w-3.5 h-3.5 text-amber-400" />
              </div>
            </div>
          </div>

          <div className="ultra-glass-card rounded-2xl p-5 space-y-3 border border-[#37d4c7]/35">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                <ArrowRight className="w-5 h-5" />
              </span>
              <span className="text-[10px] font-bold text-slate-300">LEG 2</span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Right Side User</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">{summary?.right_users ?? 0}</div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                Total users <Zap className="w-3.5 h-3.5 text-amber-400" />
              </div>
            </div>
          </div>

          <div className="ultra-glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
                <Link2 className="w-5 h-5" />
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300">PAIRS</span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Total Pairs Generated</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">{summary?.total_pairs ?? 0}</div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                Min(Left, Right) <Zap className="w-3.5 h-3.5 text-amber-400" />
              </div>
            </div>
          </div>

          <div className="ultra-glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                <Diamond className="w-5 h-5" />
              </span>
              <span className="text-[10px] font-bold text-slate-300">AVAILABLE</span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Available Pairs</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">{summary?.available_pairs ?? 0}</div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                For next rewards <Zap className="w-3.5 h-3.5 text-amber-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Rank Progress Card */}
        <div className="ultra-glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#37d4c7]">Rank Progress</h2>
              <p className="text-xs text-slate-400">Your journey through 16 royalty ranks</p>
            </div>
          </div>

          <div className="max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="btn-gradient-pink inline-block rounded-full px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider">
                  NEXT TARGET
                </span>
                <div className="mt-2.5 text-2xl font-extrabold text-purple-300">{nextRank?.name}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  → Need {pairsNeeded.toLocaleString()} more pairs
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">Reward Amount</div>
                <div className="text-2xl font-extrabold text-[#37d4c7]">
                  {Number(nextRank?.reward_amount || 0).toLocaleString()} USDT
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Progress</span>
                <span className="text-white">{nextRank?.progress ?? 0}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#37d4c7] to-purple-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, nextRank?.progress ?? 0)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-1.5">
                <span>Current: {summary?.total_pairs ?? 0}</span>
                <span>Target: {nextRank?.pairs_required ?? 25}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 16 Royalty Ranks Table */}
        <div className="ultra-glass-card rounded-2xl p-5 sm:p-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-extrabold uppercase tracking-wider text-[#37d4c7]">
                <th className="py-3 px-4">RANK</th>
                <th className="py-3 px-4">PAIRS REQUIRED</th>
                <th className="py-3 px-4">REWARD (USDT)</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4">PROGRESS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {ranks.map((r: any) => (
                <tr key={r.name} className="hover:bg-white/[0.02] transition">
                  <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2.5">
                    {r.achieved ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : r.is_next ? (
                      <Hourglass className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Lock className="w-4 h-4 text-amber-500/80" />
                    )}
                    <span>{r.name}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-200">
                    {Number(r.pairs_required).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#37d4c7]">
                    {Number(r.reward_amount).toLocaleString()} USDT
                  </td>
                  <td className="py-3.5 px-4">
                    {r.achieved ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Achieved
                      </span>
                    ) : r.is_next ? (
                      <span className="btn-gradient-purple inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-bold">
                        → Next Target
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/10 px-3 py-1 text-xs font-semibold text-slate-400">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {r.achieved || r.is_next ? (
                      <div className="flex items-center gap-2.5">
                        <div className="w-24 h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#37d4c7] to-blue-400"
                            style={{ width: `${r.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-300">{r.progress}%</span>
                      </div>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom 4-Stat Summary Bar */}
        <div className="ultra-glass-card rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-xs text-slate-400">Total Pairs</div>
            <div className="mt-1 text-2xl font-extrabold text-white">{summary?.total_pairs ?? 0}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Available Pairs</div>
            <div className="mt-1 text-2xl font-extrabold text-white">{summary?.available_pairs ?? 0}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Ranks Achieved</div>
            <div className="mt-1 text-2xl font-extrabold text-white">
              {summary?.achieved_count ?? 0} / {summary?.total_ranks ?? 16}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Next Reward</div>
            <div className="mt-1 text-2xl font-extrabold text-[#37d4c7]">
              {Number(nextRank?.reward_amount || 0).toLocaleString()} USDT
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
