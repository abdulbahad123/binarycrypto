import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Briefcase, Filter, RefreshCw, X } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { DataTable } from '../components/DataTable';

export const NetworkPage: React.FC<{ mode: 'direct' | 'team' | 'left' | 'right' }> = ({ mode }) => {
  const [members, setMembers] = useState<any[]>([]);
  const [status, setStatus] = useState('All');
  const [level, setLevel] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showAllDates, setShowAllDates] = useState(true);
  const [filterByJoin, setFilterByJoin] = useState(true);
  const [loading, setLoading] = useState(true);

  const load = async (overrideReset = false) => {
    setLoading(true);
    const params: Record<string, string> = { status: overrideReset ? 'All' : status };
    if (mode === 'team' && !overrideReset && level !== 'All') params.level = level;
    if (!overrideReset && !showAllDates) {
      if (fromDate) params.from_date = fromDate;
      if (toDate) params.to_date = toDate;
    }

    const endpoint =
      mode === 'direct'
        ? '/network/direct'
        : mode === 'left'
        ? '/network/left'
        : mode === 'right'
        ? '/network/right'
        : '/network/team';
    const { data } = await api.get(endpoint, { params });
    setMembers(data.members || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [mode]);

  const handleReset = () => {
    setStatus('All');
    setLevel('All');
    setFromDate('');
    setToDate('');
    setShowAllDates(true);
    load(true);
  };

  return (
    <Layout title="Dashboard">
      <div className="space-y-5">
        {/* Banner Card */}
        <div className="ultra-glass-card rounded-2xl p-6 flex items-center justify-between gap-4 animate-fade-up">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-[#37d4c7] to-blue-400 bg-clip-text text-transparent">
              {mode === 'direct'
                ? 'Direct Referral Network'
                : mode === 'left'
                ? 'Left Leg Team'
                : mode === 'right'
                ? 'Right Leg Team'
                : 'Downline Network'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {mode === 'direct'
                ? 'Manage your direct team members with premium analytics'
                : 'View and filter your multi-level binary downline team'}
            </p>
          </div>
          <div className="px-5 py-3 rounded-2xl bg-purple-900/25 border border-purple-500/35 text-center shrink-0 shadow-lg shadow-purple-900/20">
            <div className="text-xs font-semibold text-slate-300">Total Users</div>
            <div className="text-2xl font-extrabold text-[#37d4c7]">{members.length}</div>
          </div>
        </div>

        {/* Filter Options */}
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">FILTER OPTIONS</div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs text-slate-300 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="All" className="bg-slate-900">All Status</option>
                <option value="Active" className="bg-slate-900">Active</option>
                <option value="Inactive" className="bg-slate-900">Inactive</option>
              </select>
            </div>

            {mode === 'team' && (
              <div className="flex-1 min-w-[150px]">
                <label className="block text-xs text-slate-300 mb-1.5">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
                >
                  <option value="All" className="bg-slate-900">All Levels</option>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => (
                    <option key={lvl} value={String(lvl)} className="bg-slate-900">
                      Level {lvl}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs text-slate-300 mb-1.5">From Date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setShowAllDates(false);
                }}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs text-slate-300 mb-1.5">To Date</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setShowAllDates(false);
                }}
                className="w-full bg-[#090b10] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <button
              onClick={() => load()}
              className="teal-pill-btn flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold"
            >
              <Filter className="w-4 h-4" /> APPLY FILTER
            </button>
            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300"
              title="Reset filters"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showAllDates}
                onChange={(e) => setShowAllDates(e.target.checked)}
                className="rounded border-white/20"
              />
              <span>Show All Dates</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filterByJoin}
                onChange={(e) => setFilterByJoin(e.target.checked)}
                className="rounded border-white/20"
              />
              <span>Filter by Join Date</span>
            </label>
          </div>
        </div>

        {/* Users Table */}
        <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
            <div>
              <h3 className="text-base font-bold bg-gradient-to-r from-[#d946ef] via-[#ec4899] to-[#fda4af] bg-clip-text text-transparent">
                {mode === 'direct' ? 'Direct Team Members' : 'Downline Team Members'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Total: <span className="text-white font-semibold">{members.length}</span> users | Showing <span className="text-white font-semibold">{members.length}</span> entries
              </p>
            </div>
            <button
              onClick={() => load()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Live Data
            </button>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-400">Loading network...</div>
          ) : (
            <DataTable
              data={members}
              columns={[
                { header: '#', accessor: (_r, idx) => <span className="text-slate-400 font-medium">{idx + 1}</span> },
                {
                  header: 'USER INFO',
                  searchValue: (r: any) => `${r.first_name || ''} ${r.last_name || ''} ${r.email || ''}`,
                  accessor: (r: any) => {
                    const initial = (r.first_name?.[0] || r.username?.[0] || 'U').toUpperCase();
                    const fullName = `${r.first_name || ''} ${r.last_name || ''}`.trim() || r.username;
                    return (
                      <div className="flex flex-col items-start sm:items-center gap-1.5 min-w-[110px]">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#37d4c7] to-[#4f6ef7] flex items-center justify-center text-sm font-extrabold text-[#0b1021] shadow-md">
                          {initial}
                        </div>
                        <div className="font-bold text-white text-[11px] uppercase tracking-wide text-left sm:text-center">
                          {fullName}
                        </div>
                      </div>
                    );
                  },
                },
                {
                  header: 'USERNAME',
                  searchValue: (r: any) => r.username || '',
                  accessor: (r: any) => (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#1f1a3d] border border-purple-400/25 font-mono text-[11px] font-semibold text-[#38bdf8] whitespace-nowrap">
                      {r.username}
                    </span>
                  ),
                },
                {
                  header: 'POSITION',
                  searchValue: (r: any) => r.binary_side || '',
                  accessor: (r: any) => {
                    const side = String(r.binary_side || '').toLowerCase();
                    const isLeft = side === 'left';
                    const isRight = side === 'right';
                    return (
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide border whitespace-nowrap ${
                          isLeft
                            ? 'bg-blue-500/15 text-blue-300 border-blue-400/30'
                            : isRight
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                            : 'bg-slate-500/15 text-slate-300 border-white/10'
                        }`}
                      >
                        {isLeft && <ArrowLeft className="w-3 h-3" />}
                        {isRight && <ArrowRight className="w-3 h-3" />}
                        {side ? side.toUpperCase() : '—'}
                      </span>
                    );
                  },
                },
                ...(mode === 'team'
                  ? [{ header: 'LEVEL', accessor: (r: any) => <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-[#4f6ef7] text-xs font-bold">L{r.level}</span> }]
                  : []),
                {
                  header: 'JOIN DATE',
                  accessor: (r: any) => {
                    if (!r.created_at) return <span className="text-slate-400">—</span>;
                    const d = new Date(r.created_at);
                    const dateStr = d.toISOString().slice(0, 10);
                    const timeStr = d.toTimeString().slice(0, 5);
                    return (
                      <div className="whitespace-nowrap">
                        <div className="font-bold text-white text-[11px]">{dateStr}</div>
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-slate-300 font-mono">{timeStr}</span>
                      </div>
                    );
                  },
                },
                {
                  header: 'ACTIVATION DATE',
                  accessor: (r: any) => {
                    if (!r.activated_at) return <span className="text-xs text-slate-400 whitespace-nowrap">Not Activated</span>;
                    const d = new Date(r.activated_at);
                    const dateStr = d.toISOString().slice(0, 10);
                    const timeStr = d.toTimeString().slice(0, 5);
                    return (
                      <div className="whitespace-nowrap">
                        <div className="font-bold text-white text-[11px]">{dateStr}</div>
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-slate-300 font-mono">{timeStr}</span>
                      </div>
                    );
                  },
                },
                {
                  header: 'STATUS',
                  searchValue: (r: any) => r.status || '',
                  accessor: (r: any) => {
                    const active = r.status === 'Active';
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border whitespace-nowrap ${
                          active
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                            : 'bg-rose-500/15 text-rose-300 border-rose-400/35'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                        {active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    );
                  },
                },
                {
                  header: 'PACKAGE',
                  accessor: (r: any) => (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/35 text-[#37d4c7] font-bold text-[11px] whitespace-nowrap">
                      <Briefcase className="w-3 h-3 text-amber-300" />
                      {Number(r.package_value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
                    </span>
                  ),
                },
              ]}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};
