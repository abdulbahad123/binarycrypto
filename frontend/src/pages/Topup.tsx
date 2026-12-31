import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Gem,
  Headphones,
  Layers,
  LifeBuoy,
  Lightbulb,
  Rocket,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export const Topup: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [packages, setPackages] = useState<any[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<number | null>(null);
  const [beneficiary, setBeneficiary] = useState(user?.username || '');
  const [amount, setAmount] = useState('6500');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/packages').then((res) => {
      const list = res.data.packages || [];
      setPackages(list);
      if (list[0]) {
        const chosen = list[1] || list[0];
        setSelectedPkg(chosen.id);
        setAmount(String(chosen.min_amount));
      }
    });
  }, []);

  useEffect(() => {
    if (user?.username && !beneficiary) {
      setBeneficiary(user.username);
    }
  }, [user?.username, beneficiary]);

  const activePackage = packages.find((p) => p.id === selectedPkg);
  const minInvestment = activePackage ? Number(activePackage.min_amount) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    setMsg(null);
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post('/topup', {
        beneficiary_username: beneficiary,
        package_id: selectedPkg,
        amount: Number(amount),
      });
      setMsg(data.message);
      await refreshUser();
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Topup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Investment">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-up">
        {/* Left Column: Investment Form + 2 Summary Cards */}
        <div className="lg:col-span-8 space-y-6">
          <div className="ultra-glass-card rounded-[24px] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <Gem className="w-6 h-6 text-white" />
              <h2 className="text-2xl font-bold text-white tracking-tight">Investment</h2>
            </div>

            {msg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm">
                {msg}
              </div>
            )}
            {err && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm">
                {err}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Investment Wallet */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  Investment Wallet
                </label>
                <div className="relative">
                  <select
                    disabled
                    className="w-full appearance-none rounded-xl bg-[#161a1d] border border-[#D4AF37]/30 px-4 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-[#38b6b8]"
                  >
                    <option>
                      Fund Wallet - {Number(user?.fund_wallet || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
                    </option>
                  </select>
                </div>
              </div>

              {/* Enter Username */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  Enter Username
                </label>
                <input
                  type="text"
                  required
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  placeholder="Enter username or UID"
                  className="w-full rounded-xl bg-[#161a1d] border border-[#D4AF37]/30 px-4 py-3.5 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-[#38b6b8]"
                />
              </div>

              {/* Package Range */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    Package Range
                  </label>
                  <select
                    value={selectedPkg ?? ''}
                    onChange={(e) => {
                      const id = Number(e.target.value);
                      setSelectedPkg(id);
                      const p = packages.find((pkg) => pkg.id === id);
                      if (p) setAmount(String(p.min_amount));
                    }}
                    className="w-full rounded-xl bg-[#161a1d] border border-[#D4AF37]/30 px-4 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-[#38b6b8]"
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id} className="bg-[#161a1d] text-white">
                        {pkg.name} ({Number(pkg.min_amount).toLocaleString()} – {Number(pkg.max_amount).toLocaleString()} USDT)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    Investment Amount (USDT)
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl bg-[#161a1d] border border-[#D4AF37]/30 px-4 py-3.5 text-sm font-semibold text-white focus:outline-none focus:border-[#38b6b8]"
                  />
                </div>
              </div>

              <div className="border-t border-white/15 pt-5">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gradient-signin w-full flex items-center justify-center gap-2 rounded-2xl py-4 text-sm font-extrabold uppercase tracking-wider disabled:opacity-60"
                >
                  <Rocket className="w-4 h-4" />
                  {loading ? 'Processing...' : 'INVEST NOW'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Bottom 2 Mini Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="ultra-glass-card rounded-[24px] p-6">
              <div className="text-xs font-medium text-slate-400">Available Balance</div>
              <div className="mt-2 text-2xl font-extrabold text-blue-400 font-mono">
                {Number(user?.fund_wallet || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
              </div>
            </div>
            <div className="ultra-glass-card rounded-[24px] p-6">
              <div className="text-xs font-medium text-slate-400">Minimum Investment</div>
              <div className="mt-2 text-2xl font-extrabold text-blue-400 font-mono">
                {minInvestment.toLocaleString()} USDT
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 3 Info Cards */}
        <div className="lg:col-span-4 space-y-6">
          {/* Investment Journey */}
          <div className="ultra-glass-card rounded-[24px] p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-white" />
              <h3 className="text-lg font-bold text-white">Investment Journey</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <UserCheck className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-white">Account Selection</div>
                  <p className="text-xs text-slate-400 mt-0.5">Choose the beneficiary account for your investment</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Layers className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-white">Tier Configuration</div>
                  <p className="text-xs text-slate-400 mt-0.5">Select your preferred investment tier and amount</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-white">Secure Activation</div>
                  <p className="text-xs text-slate-400 mt-0.5">Confirm and secure your investment with encryption</p>
                </div>
              </div>
            </div>
          </div>

          {/* Support Center */}
          <div className="ultra-glass-card rounded-[24px] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <LifeBuoy className="w-5 h-5 text-white" />
              <h3 className="text-lg font-bold text-white">Support Center</h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Need assistance with your investment? Our premium support team is available 24/7 to guide you through the process.
            </p>
            <Link
              to="/user/support"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 py-2.5 text-sm font-bold text-white transition"
            >
              <Headphones className="w-4 h-4" /> Contact Support
            </Link>
          </div>

          {/* Investment Tips */}
          <div className="ultra-glass-card rounded-[24px] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Lightbulb className="w-5 h-5 text-white" />
              <h3 className="text-lg font-bold text-white">Investment Tips</h3>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                Diversify your investments across multiple tiers
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                Monitor market trends for optimal timing
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                Set realistic profit expectations
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};
