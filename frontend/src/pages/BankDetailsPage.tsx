import React, { useState } from 'react';
import { Landmark, CheckCircle2 } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Layout } from '../components/Layout';

export const BankDetailsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    bank_name: (user as any)?.bank_name || '',
    account_holder: (user as any)?.account_holder || '',
    account_number: (user as any)?.account_number || '',
    ifsc_code: (user as any)?.ifsc_code || '',
    wallet_address: user?.wallet_address || '',
  });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await api.post('/profile/bank', form);
      setMsg(res.data.message || 'Saved successfully!');
      await refreshUser();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto ultra-glass-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#37d4c7]/15 border border-[#37d4c7]/30 flex items-center justify-center text-[#37d4c7]">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Bank &amp; Crypto Payout Details</h2>
            <p className="text-xs text-slate-400">Configure your bank account and BEP20 USDT address for withdrawals</p>
          </div>
        </div>

        {msg && (
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Bank Name *</label>
              <input
                type="text"
                required
                value={form.bank_name}
                onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white"
                placeholder="e.g. HDFC Bank"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Account Holder Name *</label>
              <input
                type="text"
                required
                value={form.account_holder}
                onChange={(e) => setForm({ ...form, account_holder: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white"
                placeholder="Full Name"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Account Number *</label>
              <input
                type="text"
                required
                value={form.account_number}
                onChange={(e) => setForm({ ...form, account_number: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white"
                placeholder="Account Number"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">IFSC / SWIFT Code *</label>
              <input
                type="text"
                required
                value={form.ifsc_code}
                onChange={(e) => setForm({ ...form, ifsc_code: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white"
                placeholder="e.g. HDFC0001234"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">USDT (BEP20) Wallet Address</label>
            <input
              type="text"
              value={form.wallet_address}
              onChange={(e) => setForm({ ...form, wallet_address: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white"
              placeholder="0x..."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="teal-pill-btn rounded-xl px-6 py-2.5 text-sm"
          >
            {saving ? 'Saving...' : 'Save Payout Details'}
          </button>
        </form>
      </div>
    </Layout>
  );
};
