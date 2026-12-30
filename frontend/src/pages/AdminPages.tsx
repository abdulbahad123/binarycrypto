import React, { useEffect, useState } from 'react';
import { Award, Calendar, Check, Coins, Eye, Play, Plus, Settings, Shield, Trash2, X } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { DataTable } from '../components/DataTable';

export const AdminOverview: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [payoutDate, setPayoutDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => api.get('/admin/overview').then((res) => setStats(res.data.stats));
  useEffect(() => {
    load();
  }, []);

  const triggerRoi = async () => {
    const { data } = await api.post('/admin/roi/distribute', { payout_date: payoutDate });
    setMsg(data.message);
    load();
  };

  return (
    <Layout title="Admin Overview">
      <div className="space-y-5">
        <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Platform Control Center</h2>
              <p className="text-xs text-slate-400">Manage users, USDT deposits, payouts, and date-wise ROI testing</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="date"
              value={payoutDate}
              onChange={(e) => setPayoutDate(e.target.value)}
              className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              title="Select Payout Date to test date-wise ROI"
            />
            <button
              onClick={triggerRoi}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20"
            >
              <Play className="w-4 h-4" /> Run Daily ROI ({payoutDate})
            </button>
          </div>
        </div>

        {msg && <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}

        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Total Users', stats.total_users],
              ['Active Users', stats.active_users],
              ['Total Deposits', `${Number(stats.total_deposits_inr).toLocaleString()} USDT`],
              ['Pending Deposits', stats.pending_deposits],
              ['Total Investments', `${Number(stats.total_investments_inr).toLocaleString()} USDT`],
              ['Total Withdrawals', `${Number(stats.total_withdrawals_inr).toLocaleString()} USDT`],
              ['Pending Withdrawals', stats.pending_withdrawals],
              ['Open Tickets', stats.open_tickets],
            ].map(([k, v]) => (
              <div key={String(k)} className="glass-card rounded-2xl p-5">
                <div className="text-xs text-slate-400">{k}</div>
                <div className="text-2xl font-extrabold text-white mt-1">{v}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [walletModal, setWalletModal] = useState<any>(null);
  const [walletForm, setWalletForm] = useState({ wallet: 'fund_wallet', action: 'credit', amount: '100', remark: '' });
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => api.get('/admin/users').then((res) => setUsers(res.data.users || []));
  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (id: number, status: string) => {
    await api.patch(`/admin/users/${id}/status`, { status });
    setMsg(`User status updated to ${status}`);
    load();
  };

  const submitWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletModal) return;
    await api.post(`/admin/users/${walletModal.id}/wallet`, {
      ...walletForm,
      amount: Number(walletForm.amount),
    });
    setMsg(`Wallet updated for ${walletModal.username}`);
    setWalletModal(null);
    load();
  };

  return (
    <Layout title="Admin: Manage Users">
      <div className="space-y-4">
        {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}
        <div className="glass-card rounded-2xl p-5">
          <DataTable
            data={users}
            columns={[
              { header: 'UID', accessor: (u: any) => <span className="font-mono text-xs">{u.uid}</span> },
              {
                header: 'USER',
                accessor: (u: any) => (
                  <div>
                    <div className="font-semibold text-white">{u.first_name} {u.last_name}</div>
                    <div className="text-[11px] text-slate-400">{u.email}</div>
                  </div>
                ),
              },
              { header: 'MAIN WALLET', accessor: (u: any) => <span className="text-indigo-300 font-bold">{Number(u.main_wallet).toLocaleString()} USDT</span> },
              { header: 'FUND WALLET', accessor: (u: any) => <span className="text-emerald-400 font-bold">{Number(u.fund_wallet).toLocaleString()} USDT</span> },
              {
                header: 'STATUS',
                accessor: (u: any) => (
                  <select
                    value={u.status}
                    onChange={(e) => changeStatus(u.id, e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                  >
                    <option value="Active" className="bg-slate-900">Active</option>
                    <option value="Inactive" className="bg-slate-900">Inactive</option>
                    <option value="Suspended" className="bg-slate-900">Suspended</option>
                  </select>
                ),
              },
              {
                header: 'ACTIONS',
                accessor: (u: any) => (
                  <button
                    onClick={() => setWalletModal(u)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 text-indigo-300 text-xs font-semibold"
                  >
                    <Coins className="w-3.5 h-3.5" /> Adjust Wallet
                  </button>
                ),
              },
            ]}
          />
        </div>
      </div>

      {walletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form onSubmit={submitWallet} className="glass-card rounded-2xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Adjust Wallet: {walletModal.username}</h3>
              <button type="button" onClick={() => setWalletModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={walletForm.wallet}
              onChange={(e) => setWalletForm({ ...walletForm, wallet: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="fund_wallet" className="bg-slate-900">Fund Wallet</option>
              <option value="main_wallet" className="bg-slate-900">Main Wallet</option>
            </select>
            <select
              value={walletForm.action}
              onChange={(e) => setWalletForm({ ...walletForm, action: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="credit" className="bg-slate-900">Credit (+)</option>
              <option value="debit" className="bg-slate-900">Debit (-)</option>
            </select>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              value={walletForm.amount}
              onChange={(e) => setWalletForm({ ...walletForm, amount: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">
              Apply Adjustment
            </button>
          </form>
        </div>
      )}
    </Layout>
  );
};

export const AdminDeposits: React.FC = () => {
  const [deposits, setDeposits] = useState<any[]>([]);
  const [proofItem, setProofItem] = useState<any>(null);
  const load = () => api.get('/admin/deposits').then((res) => setDeposits(res.data.deposits || []));
  useEffect(() => {
    load();
  }, []);

  const review = async (id: number, action: 'approve' | 'reject') => {
    await api.post(`/admin/deposits/${id}/review`, { action });
    load();
  };

  return (
    <Layout title="Admin: Deposits & Fund Requests">
      <div className="glass-card rounded-2xl p-5">
        <DataTable
          data={deposits}
          columns={[
            { header: 'USER', accessor: (d: any) => <span>{d.user?.username} ({d.user?.uid})</span> },
            { header: 'TYPE', accessor: (d: any) => <span className="text-xs uppercase">{d.type}</span> },
            { header: 'AMOUNT', accessor: (d: any) => <span className="font-bold">{Number(d.amount_inr).toLocaleString()} USDT</span> },
            { header: 'TX HASH', accessor: (d: any) => <code className="text-[11px]">{d.tx_hash?.slice(0, 18)}...</code> },
            {
              header: 'PROOF',
              accessor: (d: any) =>
                d.proof_path ? (
                  <button
                    type="button"
                    onClick={() => setProofItem(d)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#37d4c7]/15 border border-[#37d4c7]/35 text-[#37d4c7] text-xs font-bold hover:bg-[#37d4c7]/25 transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Proof
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">No proof</span>
                ),
            },
            { header: 'STATUS', accessor: (d: any) => <span className="text-xs font-bold">{d.status}</span> },
            {
              header: 'ACTION',
              accessor: (d: any) =>
                d.status === 'Pending' ? (
                  <div className="flex gap-1.5">
                    <button onClick={() => review(d.id, 'approve')} className="p-1.5 rounded-lg bg-emerald-600 text-white">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => review(d.id, 'reject')} className="p-1.5 rounded-lg bg-rose-600 text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">Reviewed</span>
                ),
            },
          ]}
        />
      </div>

      {proofItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="ultra-glass-card rounded-3xl max-w-xl w-full p-6 space-y-4 border border-[#37d4c7]/30">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Payment Proof — {proofItem.user?.username}
                </h3>
                <p className="text-xs text-slate-400">
                  {Number(proofItem.amount_inr).toLocaleString()} USDT • TX: {proofItem.tx_hash}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProofItem(null)}
                className="p-1.5 rounded-lg bg-white/5 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {String(proofItem.proof_path).toLowerCase().endsWith('.pdf') ? (
              <a
                href={`/api/storage/${proofItem.proof_path}`}
                target="_blank"
                rel="noreferrer"
                className="teal-pill-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
              >
                Open Uploaded PDF Proof
              </a>
            ) : (
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/40 max-h-[65vh] flex items-center justify-center">
                <img
                  src={`/api/storage/${proofItem.proof_path}`}
                  alt="Deposit proof"
                  className="max-h-[62vh] w-auto object-contain"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export const AdminWithdrawals: React.FC = () => {
  const [rows, setRows] = useState<any[]>([]);
  const load = () => api.get('/admin/withdrawals').then((res) => setRows(res.data.withdrawals || []));
  useEffect(() => {
    load();
  }, []);

  const review = async (id: number, action: 'approve' | 'reject') => {
    await api.post(`/admin/withdrawals/${id}/review`, { action });
    load();
  };

  return (
    <Layout title="Admin: Crypto Withdrawals">
      <div className="glass-card rounded-2xl p-5">
        <DataTable
          data={rows}
          columns={[
            { header: 'USER', accessor: (w: any) => <span>{w.user?.username} ({w.user?.uid})</span> },
            { header: 'AMOUNT', accessor: (w: any) => <span className="font-bold">{Number(w.amount_inr).toLocaleString()} USDT</span> },
            { header: 'USDT', accessor: (w: any) => <span className="text-emerald-400 font-bold">{Number(w.amount_usdt).toFixed(4)}</span> },
            { header: 'WALLET', accessor: (w: any) => <code className="text-[11px]">{w.destination_address?.slice(0, 14)}...</code> },
            { header: 'STATUS', accessor: (w: any) => <span className="text-xs font-bold">{w.status}</span> },
            {
              header: 'ACTION',
              accessor: (w: any) =>
                w.status === 'Pending' ? (
                  <div className="flex gap-1.5">
                    <button onClick={() => review(w.id, 'approve')} className="p-1.5 rounded-lg bg-emerald-600 text-white">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => review(w.id, 'reject')} className="p-1.5 rounded-lg bg-rose-600 text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">Settled</span>
                ),
            },
          ]}
        />
      </div>
    </Layout>
  );
};

export const AdminTickets: React.FC = () => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [activeTicket, setActiveTicket] = useState<any>(null);
  const [replyMsg, setReplyMsg] = useState('');
  const [replyStatus, setReplyStatus] = useState('Pending');
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => api.get('/admin/tickets').then((res) => setTickets(res.data.tickets || []));
  useEffect(() => {
    load();
  }, []);

  const changeTicketStatus = async (id: number, status: string) => {
    await api.patch(`/admin/tickets/${id}/status`, { status });
    setMsg(`Ticket status updated to ${status}`);
    load();
  };

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyMsg.trim()) return;
    await api.post(`/admin/tickets/${activeTicket.id}/reply`, { message: replyMsg, status: replyStatus });
    setReplyMsg('');
    setActiveTicket(null);
    setMsg('Reply sent.');
    load();
  };

  return (
    <Layout title="Admin: Support Tickets">
      <div className="space-y-4">
        {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}
        <div className="glass-card rounded-2xl p-5">
          <DataTable
            data={tickets}
            columns={[
              { header: 'TICKET #', accessor: (t: any) => <span className="font-mono text-xs">{t.ticket_number}</span> },
              { header: 'USER', accessor: (t: any) => <span>{t.user?.username}</span> },
              { header: 'SUBJECT', accessor: (t: any) => <span>{t.subject}</span> },
              {
                header: 'STATUS',
                accessor: (t: any) => (
                  <select
                    value={t.status}
                    onChange={(e) => changeTicketStatus(t.id, e.target.value)}
                    className="bg-white/5 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Open" className="bg-slate-900">Open</option>
                    <option value="Pending" className="bg-slate-900">Pending</option>
                    <option value="Waiting" className="bg-slate-900">Waiting</option>
                    <option value="Closed" className="bg-slate-900">Closed</option>
                  </select>
                ),
              },
              {
                header: 'ACTION',
                accessor: (t: any) => (
                  <button
                    onClick={() => {
                      setActiveTicket(t);
                      setReplyStatus(t.status || 'Pending');
                    }}
                    className="px-3 py-1 rounded-lg bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-300 text-xs font-semibold"
                  >
                    Reply
                  </button>
                ),
              },
            ]}
          />
        </div>
      </div>

      {activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form onSubmit={sendReply} className="glass-card rounded-2xl p-6 max-w-lg w-full space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-white">{activeTicket.ticket_number} • {activeTicket.subject}</h3>
                <p className="text-xs text-slate-400">From: {activeTicket.user?.username}</p>
              </div>
              <button type="button" onClick={() => setActiveTicket(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-52 overflow-y-auto space-y-2 p-3 rounded-xl bg-black/40 border border-white/10">
              {activeTicket.messages?.map((m: any) => (
                <div
                  key={m.id}
                  className={`p-2.5 rounded-xl text-xs ${
                    m.sender_role === 'admin'
                      ? 'bg-blue-600/20 border border-blue-500/30 ml-6'
                      : 'bg-white/5 border border-white/10 mr-6'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400 mb-0.5">
                    {m.sender_role === 'admin' ? 'Admin' : activeTicket.user?.username}
                  </div>
                  <div className="text-slate-200">{m.message}</div>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Set Status After Reply</label>
              <select
                value={replyStatus}
                onChange={(e) => setReplyStatus(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Open" className="bg-slate-900">Open</option>
                <option value="Pending" className="bg-slate-900">Pending</option>
                <option value="Waiting" className="bg-slate-900">Waiting</option>
                <option value="Closed" className="bg-slate-900">Closed</option>
              </select>
            </div>

            <textarea
              rows={3}
              required
              value={replyMsg}
              onChange={(e) => setReplyMsg(e.target.value)}
              placeholder="Write your reply..."
              className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs text-white"
            />
            <button type="submit" className="btn-electric w-full py-2.5 rounded-xl text-white text-xs font-bold">
              Send Reply &amp; Update Status
            </button>
          </form>
        </div>
      )}
    </Layout>
  );
};

export const AdminSettings: React.FC = () => {
  const [form, setForm] = useState<any>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    api.get('/admin/settings').then((res) => setForm(res.data.settings));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await api.put('/admin/settings', form);
    setMsg(data.message);
  };

  if (!form) {
    return (
      <Layout title="Admin: System Settings">
        <div className="py-10 text-center text-sm text-slate-400">Loading settings...</div>
      </Layout>
    );
  }

  return (
    <Layout title="Admin: System Settings">
      <form onSubmit={handleSave} className="max-w-2xl glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Platform &amp; Crypto Sandbox Configuration</h2>
        </div>

        {msg && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">{msg}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">USDT Conversion Rate</label>
            <input
              type="number"
              value={form.usdt_rate || '1'}
              onChange={(e) => setForm({ ...form, usdt_rate: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Withdrawal Fee (%)</label>
            <input
              type="number"
              value={form.withdrawal_fee_percent || '5'}
              onChange={(e) => setForm({ ...form, withdrawal_fee_percent: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Min Withdrawal (USDT)</label>
            <input
              type="number"
              value={form.min_withdrawal_inr || '10'}
              onChange={(e) => setForm({ ...form, min_withdrawal_inr: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Sandbox Auto-Settle Payouts</label>
            <select
              value={form.sandbox_auto_settle || '1'}
              onChange={(e) => setForm({ ...form, sandbox_auto_settle: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
            >
              <option value="1" className="bg-slate-900">Enabled (Instant Test Payout)</option>
              <option value="0" className="bg-slate-900">Disabled (Manual Admin Approval)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Company USDT (BEP20) Address</label>
          <input
            type="text"
            value={form.company_usdt_address || ''}
            onChange={(e) => setForm({ ...form, company_usdt_address: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Company BTC Address</label>
          <input
            type="text"
            value={form.company_btc_address || ''}
            onChange={(e) => setForm({ ...form, company_btc_address: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Announcement Marquee Text</label>
          <textarea
            rows={2}
            value={form.announcement || ''}
            onChange={(e) => setForm({ ...form, announcement: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="pt-2 border-t border-white/10 space-y-4">
          <h3 className="text-sm font-bold text-[#4f6ef7]">Crypto Gateway Mode &amp; API Keys (Sandbox / Live)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Active Crypto Mode</label>
              <select
                value={form.crypto_mode || 'sandbox'}
                onChange={(e) => setForm({ ...form, crypto_mode: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
              >
                <option value="sandbox" className="bg-slate-900">Built-in Sandbox (Test Wallet)</option>
                <option value="metamask_bep20" className="bg-slate-900">MetaMask BEP20 (Real On-Chain)</option>
                <option value="nowpayments_sandbox" className="bg-slate-900">NOWPayments Sandbox Key</option>
                <option value="nowpayments_live" className="bg-slate-900">NOWPayments Live Key</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">BSC Chain ID (0x38 Mainnet / 0x61 Testnet)</label>
              <input
                type="text"
                value={form.bsc_chain_id || '0x38'}
                onChange={(e) => setForm({ ...form, bsc_chain_id: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">NOWPayments API Key (Sandbox or Live)</label>
              <input
                type="password"
                placeholder="Paste NOWPayments API Key..."
                value={form.nowpayments_api_key || ''}
                onChange={(e) => setForm({ ...form, nowpayments_api_key: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">NOWPayments IPN Secret</label>
              <input
                type="password"
                placeholder="Paste IPN Secret..."
                value={form.nowpayments_ipn_secret || ''}
                onChange={(e) => setForm({ ...form, nowpayments_ipn_secret: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">BSC RPC URL</label>
              <input
                type="text"
                value={form.bsc_rpc_url || 'https://bsc-dataseed.binance.org/'}
                onChange={(e) => setForm({ ...form, bsc_rpc_url: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">BEP20 USDT Contract Address</label>
              <input
                type="text"
                value={form.usdt_contract_address || '0x55d398326f99059fF775485246999027B3197955'}
                onChange={(e) => setForm({ ...form, usdt_contract_address: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white"
              />
            </div>
          </div>
        </div>

        <button type="submit" className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold">
          Save Settings
        </button>
      </form>
    </Layout>
  );
};

export const AdminRewards: React.FC = () => {
  const [ranks, setRanks] = useState<Array<{ name: string; pairs: number; reward_amount: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    api
      .get('/admin/rewards')
      .then((res) => setRanks(res.data.ranks || []))
      .finally(() => setLoading(false));
  }, []);

  const updateRow = (idx: number, field: 'name' | 'pairs' | 'reward_amount', value: string) => {
    setRanks((prev) =>
      prev.map((r, i) =>
        i === idx
          ? { ...r, [field]: field === 'name' ? value : Number(value || 0) }
          : r
      )
    );
  };

  const addRank = () => {
    const last = ranks[ranks.length - 1];
    setRanks((prev) => [
      ...prev,
      {
        name: `Rank ${prev.length + 1}`,
        pairs: last ? last.pairs * 2 : 25,
        reward_amount: last ? last.reward_amount * 2 : 5000,
      },
    ]);
  };

  const removeRank = (idx: number) => {
    if (ranks.length <= 1) return;
    setRanks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const { data } = await api.put('/admin/rewards', { ranks });
      setRanks(data.ranks || ranks);
      setMsg(data.message || 'Rank rewards settings saved!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Admin: Rank Rewards Settings">
      <form onSubmit={handleSave} className="space-y-5 animate-fade-up">
        <div className="ultra-glass-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#37d4c7]/15 border border-[#37d4c7]/30 flex items-center justify-center text-[#37d4c7]">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">Rank Rewards Settings</h1>
              <p className="text-xs text-slate-400">Configure Royalty Ranks, required Left/Right pairs, and USDT reward amounts</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={addRank}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10 transition"
            >
              <Plus className="w-4 h-4" /> Add Rank
            </button>
            <button
              type="submit"
              disabled={saving}
              className="teal-pill-btn rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Rewards Settings'}
            </button>
          </div>
        </div>

        {msg && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            {msg}
          </div>
        )}

        <div className="ultra-glass-card rounded-3xl p-6 overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Loading rank rewards...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-[#37d4c7]">
                  <th className="py-3 px-3">#</th>
                  <th className="py-3 px-3">Rank Name</th>
                  <th className="py-3 px-3">Pairs Required</th>
                  <th className="py-3 px-3">Reward (USDT)</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {ranks.map((rank, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-3 text-xs font-bold text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        required
                        value={rank.name}
                        onChange={(e) => updateRow(idx, 'name', e.target.value)}
                        className="w-full min-w-[140px] rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        min={1}
                        required
                        value={rank.pairs}
                        onChange={(e) => updateRow(idx, 'pairs', e.target.value)}
                        className="w-full min-w-[120px] rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        min={0}
                        required
                        value={rank.reward_amount}
                        onChange={(e) => updateRow(idx, 'reward_amount', e.target.value)}
                        className="w-full min-w-[140px] rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-[#37d4c7] font-bold focus:outline-none focus:border-[#37d4c7]"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeRank(idx)}
                        disabled={ranks.length <= 1}
                        className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 disabled:opacity-30 transition"
                        title="Remove rank"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </form>
    </Layout>
  );
};

export const AdminEvents: React.FC = () => {
  const [events, setEvents] = useState<
    Array<{ id: number; title: string; date: string; location: string; category: string; summary: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    api
      .get('/admin/events')
      .then((res) => setEvents(res.data.events || []))
      .finally(() => setLoading(false));
  }, []);

  const updateItem = (idx: number, field: 'title' | 'date' | 'location' | 'category' | 'summary', value: string) => {
    setEvents((prev) => prev.map((ev, i) => (i === idx ? { ...ev, [field]: value } : ev)));
  };

  const addItem = () => {
    const nextId = events.reduce((m, e) => Math.max(m, e.id || 0), 0) + 1;
    setEvents((prev) => [
      {
        id: nextId,
        title: 'New Announcement / Event',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        location: 'Online Webinar',
        category: 'Summit',
        summary: 'Enter details about this update or upcoming event...',
      },
      ...prev,
    ]);
  };

  const removeItem = (idx: number) => {
    setEvents((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const { data } = await api.put('/admin/events', { events });
      setEvents(data.events || events);
      setMsg(data.message || 'News & Events updated!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Admin: News & Events">
      <form onSubmit={handleSave} className="space-y-5 animate-fade-up">
        <div className="ultra-glass-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">News &amp; Events Management</h1>
              <p className="text-xs text-slate-400">
                Create, edit, or remove announcements (Latest News) and upcoming events visible to all users
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10 transition"
            >
              <Plus className="w-4 h-4" /> Add News / Event
            </button>
            <button
              type="submit"
              disabled={saving}
              className="teal-pill-btn rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save News & Events'}
            </button>
          </div>
        </div>

        {msg && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            {msg}
          </div>
        )}

        {loading ? (
          <div className="ultra-glass-card rounded-3xl p-12 text-center text-sm text-slate-400">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="ultra-glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
            No news or events yet. Click &quot;Add News / Event&quot; to create one.
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((ev, idx) => (
              <div key={ev.id} className="ultra-glass-card rounded-2xl p-5 space-y-4 border border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-[#37d4c7]">Item #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-400 mb-1">Title</label>
                    <input
                      type="text"
                      required
                      value={ev.title}
                      onChange={(e) => updateItem(idx, 'title', e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Date</label>
                    <input
                      type="text"
                      required
                      value={ev.date}
                      onChange={(e) => updateItem(idx, 'date', e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Section / Category</label>
                    <select
                      value={ev.category}
                      onChange={(e) => updateItem(idx, 'category', e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
                    >
                      <option value="Release" className="bg-slate-900">Latest News (Release)</option>
                      <option value="News" className="bg-slate-900">Latest News (Announcement)</option>
                      <option value="Summit" className="bg-slate-900">Upcoming Event (Summit)</option>
                      <option value="Webinar" className="bg-slate-900">Upcoming Event (Webinar)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Location / Label</label>
                    <input
                      type="text"
                      required
                      value={ev.location}
                      onChange={(e) => updateItem(idx, 'location', e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-400 mb-1">Summary / Description</label>
                    <textarea
                      rows={2}
                      required
                      value={ev.summary}
                      onChange={(e) => updateItem(idx, 'summary', e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </form>
    </Layout>
  );
};
