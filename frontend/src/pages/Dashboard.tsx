import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Copy,
  Crown,
  Gem,
  Gift,
  Layers,
  List,
  Network,
  Share2,
  TrendingUp,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  Wallet,
} from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedSide, setCopiedSide] = useState<'left' | 'right' | null>(null);
  const analyticsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get('/dashboard/summary')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const copyRef = (side: 'left' | 'right', url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedSide(side);
    setTimeout(() => setCopiedSide(null), 1800);
  };

  const scrollAnalytics = (dir: number) => {
    analyticsRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  if (loading || !data) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Loading Binary Crypto Dashboard...</div>
      </Layout>
    );
  }

  const { user, announcement, income_analytics, wallets, team_stats, recent_earnings } = data;
  const origin = window.location.origin;
  const refCode = user?.username || user?.uid || 'AMRS1234567';
  const leftUrl = `${origin}/register?ref=${refCode}&side=left`;
  const rightUrl = `${origin}/register?ref=${refCode}&side=right`;

  const memberSince = user?.activated_at
    ? new Date(user.activated_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Jun 2025';

  const incomeCards = [
    {
      label: 'TOTAL REVENUE',
      value: income_analytics?.total_revenue ?? 0,
      todayVal: null as number | null,
      isTotal: true,
      icon: <TrendingUp className="w-5 h-5 text-blue-400" />,
      iconBg: 'bg-blue-500/20 border-blue-400/30',
    },
    {
      label: 'REFERRAL INCOME',
      value: income_analytics?.direct_income ?? 0,
      todayVal: Number(income_analytics?.today_direct || 0),
      isTotal: false,
      icon: <UserPlus className="w-5 h-5 text-[#37d4c7]" />,
      iconBg: 'bg-[#37d4c7]/15 border-[#37d4c7]/30',
    },
    {
      label: 'MATCHING INCOME',
      value: income_analytics?.binary_income ?? 0,
      todayVal: Number(income_analytics?.today_binary || 0),
      isTotal: false,
      icon: <Layers className="w-5 h-5 text-purple-300" />,
      iconBg: 'bg-purple-500/20 border-purple-400/30',
    },
    {
      label: 'SPONSOR MATCHING INCOME',
      value: income_analytics?.sponsor_matching_income ?? 0,
      todayVal: Number(income_analytics?.today_sponsor_matching || 0),
      isTotal: false,
      icon: <Award className="w-5 h-5 text-cyan-300" />,
      iconBg: 'bg-cyan-500/20 border-cyan-400/30',
    },
    {
      label: 'REWARD INCOME',
      value: income_analytics?.reward_income ?? 0,
      todayVal: Number(income_analytics?.today_reward || 0),
      isTotal: false,
      icon: <Gift className="w-5 h-5 text-amber-300" />,
      iconBg: 'bg-amber-500/20 border-amber-400/30',
    },
  ];

  return (
    <Layout>
      <div className="space-y-5">
        {/* 1. Announcement Marquee */}
        <div
          className="animate-fade-up rounded-2xl px-4 py-3 overflow-hidden bg-[#140e28]/90"
          style={{ border: '1px solid rgba(55, 212, 199, 0.22)' }}
        >
          <div className="animate-marquee text-sm font-semibold text-slate-200 gap-16">
            <span>{announcement}</span>
            <span>{announcement}</span>
          </div>
        </div>

        {/* 2. Top Row: User Profile Card + Referral Network Card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* User Profile Card */}
          <div className="ultra-glass-card rounded-3xl p-6 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-purple-500/20">
                  <div className="w-full h-full rounded-[14px] bg-[#16102e] flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#37d4c7] via-blue-500 to-pink-500 flex items-center justify-center text-xl font-extrabold text-white">
                      {(user?.first_name || 'U').slice(0, 1).toUpperCase()}
                    </div>
                  </div>
                </div>
                <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#102b2a] border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                  <Crown className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex-1 w-full min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <h2 className="text-2xl font-bold text-white">{user?.first_name || 'User'}</h2>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                      user?.status === 'Active'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                    }`}
                  >
                    {user?.status || 'ACTIVE'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">USERNAME</div>
                    <div className="mt-1 text-sm font-bold text-[#37d4c7] truncate">{user?.username || 'AMRS1234567'}</div>
                  </div>
                  <div className="rounded-xl border border-purple-400/25 bg-purple-500/[0.07] px-3.5 py-2.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-purple-300">SPONSOR ID</div>
                    <div className="mt-1 text-sm font-bold text-white truncate">{user?.sponsor?.username || 'Admin'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">PACKAGE</div>
                <div className="mt-1 text-xl font-extrabold text-[#37d4c7]">
                  {Number(user?.package_value || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">MEMBER SINCE</div>
                <div className="mt-1 text-xl font-extrabold text-white">{memberSince}</div>
              </div>
            </div>
          </div>

          {/* Referral Network Card */}
          <div className="ultra-glass-card rounded-3xl p-6 flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#37d4c7]">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#37d4c7]">Referral Network</h2>
                <p className="text-xs text-slate-400">Invite &amp; Earn Premium Rewards</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5 text-[#37d4c7]" /> Left Side
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={leftUrl}
                    className="min-w-0 flex-1 rounded-xl border border-white/20 bg-black/25 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copyRef('left', leftUrl)}
                    className="teal-pill-btn shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs"
                  >
                    {copiedSide === 'left' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSide === 'left' ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400" /> Right Side
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={rightUrl}
                    className="min-w-0 flex-1 rounded-xl border border-white/20 bg-black/25 px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copyRef('right', rightUrl)}
                    className="teal-pill-btn shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs"
                  >
                    {copiedSide === 'right' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSide === 'right' ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>Left Leg: <strong className="text-[#37d4c7]">{team_stats?.left_team ?? 0} members</strong></span>
              <span>Right Leg: <strong className="text-emerald-400">{team_stats?.right_team ?? 0} members</strong></span>
              <Link to="/tree-view" className="text-[#37d4c7] hover:underline font-semibold inline-flex items-center gap-1">
                Open Binary Tree <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3. Income Analytics Carousel */}
        <div className="ultra-glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#37d4c7]">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#37d4c7]">Income Analytics</h3>
                <p className="text-xs text-slate-400">Real-time earnings overview</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollAnalytics(-1)}
                className="w-8 h-8 rounded-full teal-pill-btn flex items-center justify-center"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollAnalytics(1)}
                className="w-8 h-8 rounded-full teal-pill-btn flex items-center justify-center"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={analyticsRef}
            className="flex gap-4 overflow-x-auto pb-2"
          >
            {incomeCards.map((card) => (
              <div
                key={card.label}
                className="min-w-[245px] flex-1 rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${card.iconBg}`}>
                    {card.icon}
                  </div>
                  <div className="min-w-0 flex-1 text-right">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                      {card.label}
                    </div>
                    <div className="text-xl font-extrabold text-white mt-0.5">
                      {Number(card.value).toLocaleString(undefined, { minimumFractionDigits: 2 })}{' '}
                      <span className="text-xs text-[#37d4c7]">USDT</span>
                    </div>
                  </div>
                </div>

                {card.isTotal ? (
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Daily Performance</span>
                      <span className="font-bold text-emerald-400">+0.0%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-[#37d4c7] to-blue-500" />
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> TODAY
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold">
                      +{(card.todayVal ?? 0).toFixed(2)} USDT
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 4. Full-Width Digital Wallets (Reference Layout) */}
        <div className="ultra-glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
                <Wallet className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-extrabold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                Digital Wallets
              </h3>
            </div>
            <span className="teal-pill-btn px-4 py-1.5 rounded-full text-xs font-extrabold tracking-wide">
              2 WALLETS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              to="/user/payout"
              className="rounded-2xl border border-white/10 bg-white/[0.03] hover:border-[#37d4c7]/40 p-6 transition block"
            >
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 mb-4">
                <Coins className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">MAIN WALLET</div>
              <div className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">
                {Number(wallets?.main_wallet || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}{' '}
                <span className="text-base text-[#37d4c7]">USDT</span>
              </div>
            </Link>

            <Link
              to="/user/topup/index"
              className="rounded-2xl border border-white/10 bg-white/[0.03] hover:border-purple-400/40 p-6 transition block"
            >
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 mb-4">
                <Gem className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">FUND WALLET</div>
              <div className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">
                {Number(wallets?.fund_wallet || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}{' '}
                <span className="text-base text-purple-300">USDT</span>
              </div>
            </Link>
          </div>
        </div>

        {/* 5. Bottom 2-Column Row: Team Section + Recent Earnings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Team Section */}
          <div className="ultra-glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
                  <Network className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-extrabold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                  Team Section
                </h3>
              </div>
              <Link to="/tree-view" className="text-xs font-bold text-[#37d4c7] hover:underline">
                View Binary Tree →
              </Link>
            </div>

            <div className="space-y-3">
              <Link
                to="/direct-users"
                className="flex items-center justify-between rounded-2xl px-4 py-3.5 bg-gradient-to-r from-blue-600/80 to-sky-400/80 hover:brightness-105 transition shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-black/25 flex items-center justify-center text-white">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-white">Total Directs</span>
                </div>
                <span className="text-lg font-extrabold text-white">{team_stats?.total_directs ?? 0}</span>
              </Link>

              <Link
                to="/direct-users"
                className="flex items-center justify-between rounded-2xl px-4 py-3.5 bg-gradient-to-r from-emerald-600/85 to-teal-400/80 hover:brightness-105 transition shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-black/25 flex items-center justify-center text-white">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-white">Active Directs</span>
                </div>
                <span className="text-lg font-extrabold text-white">{team_stats?.active_directs ?? 0}</span>
              </Link>

              <Link
                to="/direct-users"
                className="flex items-center justify-between rounded-2xl px-4 py-3.5 bg-gradient-to-r from-rose-600/80 to-red-400/80 hover:brightness-105 transition shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-black/25 flex items-center justify-center text-white">
                    <UserX className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-white">Inactive Directs</span>
                </div>
                <span className="text-lg font-extrabold text-white">{team_stats?.inactive_directs ?? 0}</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <Link
                to="/left-team"
                className="rounded-2xl border border-blue-400/20 bg-blue-500/10 px-4 py-3.5 flex items-center justify-between hover:border-blue-400/45 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/25 flex items-center justify-center text-blue-300">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">Left Team</div>
                    <div className="text-xl font-extrabold text-white">{team_stats?.left_team ?? 0}</div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/25 text-blue-300">Left</span>
              </Link>

              <Link
                to="/right-team"
                className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3.5 flex items-center justify-between hover:border-emerald-400/45 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/25 flex items-center justify-center text-emerald-300">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">Right Team</div>
                    <div className="text-xl font-extrabold text-white">{team_stats?.right_team ?? 0}</div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/25 text-emerald-300">Right</span>
              </Link>
            </div>
          </div>

          {/* Recent Earnings */}
          <div className="ultra-glass-card rounded-3xl p-6 space-y-4 flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center text-white">
                  <List className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-extrabold text-[#37d4c7]">Recent Earnings</h3>
              </div>
              <Link to="/user/income-report" className="text-xs font-bold text-[#37d4c7] hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto max-h-[340px] overflow-y-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-extrabold uppercase tracking-wider text-white">
                    <th className="py-2.5 pr-3">AMOUNT</th>
                    <th className="py-2.5 px-3">REMARK</th>
                    <th className="py-2.5 pl-3 text-right">DATE &amp; TIME</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs sm:text-sm">
                  {(recent_earnings || []).length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-10 text-center text-slate-400">
                        No recent earnings yet.
                      </td>
                    </tr>
                  ) : (
                    (recent_earnings || []).map((row: any) => (
                      <tr key={row.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 pr-3 font-extrabold text-[#37d4c7] whitespace-nowrap">
                          {Number(row.amount).toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-slate-200 leading-snug">{row.remark}</td>
                        <td className="py-3 pl-3 text-right text-xs text-slate-400 whitespace-nowrap">
                          {new Date(row.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
