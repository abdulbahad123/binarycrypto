import React, { useCallback, useEffect, useState } from 'react';
import { LogOut, Mail, Phone, RefreshCw, Search, ShieldCheck, Trash2 } from 'lucide-react';
import api from '../lib/api';

interface EnquiryItem {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message: string;
  source: string;
  status: 'new' | 'contacted' | 'closed';
  ip_address?: string;
  created_at: string;
}

export const ParentAdmin: React.FC = () => {
  const [token, setToken] = useState<string>(() => localStorage.getItem('parent_admin_token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [stats, setStats] = useState({ total: 0, new: 0, contacted: 0, closed: 0 });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchEnquiries = useCallback(async (tok: string) => {
    if (!tok) return;
    setLoading(true);
    try {
      const { data } = await api.get('/parent-admin/enquiries', {
        headers: { 'X-Parent-Admin-Token': tok },
      });
      setEnquiries(data.enquiries || []);
      setStats(data.stats || { total: 0, new: 0, contacted: 0, closed: 0 });
    } catch (err: any) {
      if (err?.response?.status === 401) {
        localStorage.removeItem('parent_admin_token');
        setToken('');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) fetchEnquiries(token);
  }, [token, fetchEnquiries]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const { data } = await api.post('/parent-admin/login', { email, password });
      localStorage.setItem('parent_admin_token', data.token);
      setToken(data.token);
    } catch (err: any) {
      setAuthError(err?.response?.data?.message || 'Invalid Parent Admin credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: 'new' | 'contacted' | 'closed') => {
    await api.patch(
      `/parent-admin/enquiries/${id}/status`,
      { status },
      { headers: { 'X-Parent-Admin-Token': token } }
    );
    fetchEnquiries(token);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this enquiry permanently?')) return;
    await api.delete(`/parent-admin/enquiries/${id}`, {
      headers: { 'X-Parent-Admin-Token': token },
    });
    fetchEnquiries(token);
  };

  const handleLogout = () => {
    localStorage.removeItem('parent_admin_token');
    setToken('');
    setEnquiries([]);
  };

  const filtered = enquiries.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      (item.phone || '').toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q)
    );
  });

  if (!token) {
    return (
      <div className="min-h-screen binary-aura-bg flex items-center justify-center p-4">
        <div className="ultra-glass-card w-full max-w-md rounded-3xl p-7 sm:p-8 animate-fade-up">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#37d4c7] to-[#4f6ef7] text-[#091221] shadow-lg">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">Parent Admin Panel</h1>
            <p className="mt-1 text-xs text-slate-400">Sign in to manage all software enquiries</p>
          </div>

          {authError && (
            <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Parent Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parentadmin@nooryak.com"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="teal-pill-btn w-full rounded-xl py-3 text-sm disabled:opacity-60"
            >
              {authLoading ? 'Signing in...' : 'Sign In to Parent Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen binary-aura-bg p-4 sm:p-8 text-white">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Bar */}
        <div className="ultra-glass-card rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#37d4c7] to-[#4f6ef7] text-[#091221]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold">Parent Admin — Enquiries</h1>
              <p className="text-xs text-slate-400">All enquiries submitted from the User &amp; Admin demo panels</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchEnquiries(token)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Enquiries', value: stats.total, color: 'text-[#37d4c7]' },
            { label: 'New', value: stats.new, color: 'text-amber-300' },
            { label: 'Contacted', value: stats.contacted, color: 'text-blue-300' },
            { label: 'Closed', value: stats.closed, color: 'text-emerald-300' },
          ].map((s) => (
            <div key={s.label} className="glass-card rounded-2xl p-5">
              <div className="text-xs font-semibold text-slate-400">{s.label}</div>
              <div className={`mt-1 text-2xl font-extrabold ${s.color}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Table Card */}
        <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">Submitted Enquiries ({filtered.length})</h2>
            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone..."
                className="w-full rounded-xl border border-white/15 bg-black/40 pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-[#37d4c7] uppercase tracking-wide">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Name &amp; Contact</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      No enquiries submitted yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 min-w-[200px]">
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-slate-300">
                          <Mail className="h-3 w-3 text-[#37d4c7]" /> {item.email}
                        </div>
                        {item.phone && (
                          <div className="mt-0.5 flex items-center gap-1.5 text-slate-300">
                            <Phone className="h-3 w-3 text-amber-300" /> {item.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 max-w-sm text-slate-200 whitespace-pre-wrap">{item.message}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-200 whitespace-nowrap">
                          {item.source.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value as any)}
                          className="rounded-lg border border-white/15 bg-[#0a0c14] px-2.5 py-1 text-[11px] font-semibold text-white focus:border-[#37d4c7] focus:outline-none"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-300">
                        {new Date(item.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                          title="Delete enquiry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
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
  );
};
