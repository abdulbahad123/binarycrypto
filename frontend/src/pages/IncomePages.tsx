import React, { useEffect, useState } from 'react';
import { ArrowUp, Calendar, CheckCircle2, Download, Filter, RotateCcw, Search, User as UserIcon } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { DataTable } from '../components/DataTable';

export const IncomeDetailsPage: React.FC<{
  type: 'roi' | 'direct' | 'bonanza' | 'binary' | 'direct_binary' | 'reward';
}> = ({ type }) => {
  const [data, setData] = useState<{ total: number; logs: any[] }>({ total: 0, logs: [] });
  const [fromUsername, setFromUsername] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const titleMap: Record<string, string> = {
    roi: 'Stake Holder Reward',
    direct: 'Referral Income',
    binary: 'Matching Income',
    direct_binary: 'Sponsor Matching Income',
    reward: 'Reward Income',
    bonanza: 'Tour Reward',
  };

  const load = (reset = false) => {
    const params: Record<string, string> = {};
    if (!reset) {
      if (fromUsername.trim()) params.from_username = fromUsername.trim();
      if (fromDate) params.from_date = fromDate;
      if (toDate) params.to_date = toDate;
    }
    api.get(`/income/details/${type}`, { params }).then((res) => setData(res.data));
  };

  useEffect(() => {
    setFromUsername('');
    setFromDate('');
    setToDate('');
    load(true);
  }, [type]);

  return (
    <Layout>
      <div className="space-y-5 animate-fade-up">
        {/* Top Banner */}
        <div className="ultra-glass-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              <span className="text-blue-400">{titleMap[type]}</span> History
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Track and monitor your {titleMap[type].toLowerCase()} earnings in real-time
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-right">
            <div className="text-[11px] text-slate-400">Total Records</div>
            <div className="text-xl font-extrabold text-white">{data.logs.length}</div>
          </div>
        </div>

        {/* Filters Card */}
        <div className="ultra-glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Filter className="w-4 h-4 text-blue-400" /> Filters
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5">
                <UserIcon className="w-3.5 h-3.5 text-blue-400" /> Filter by From Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fromUsername}
                  onChange={(e) => setFromUsername(e.target.value)}
                  placeholder="Enter Username or ID"
                  className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 pr-9 text-xs text-white placeholder:text-slate-500"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" /> From Date
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" /> To Date
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => load(false)}
              className="rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-bold text-white inline-flex items-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Apply Filters
            </button>
            <button
              type="button"
              onClick={() => {
                setFromUsername('');
                setFromDate('');
                setToDate('');
                load(true);
              }}
              className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All
            </button>
          </div>
        </div>

        {/* Transaction Records Table */}
        <div className="ultra-glass-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Transaction Records</h2>
              <p className="text-xs text-blue-300">Showing all {titleMap[type].toLowerCase()} transactions</p>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-400">Total Earned</div>
              <div className="text-lg font-extrabold text-[#37d4c7]">
                {Number(data.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT
              </div>
            </div>
          </div>

          <DataTable
            data={data.logs}
            columns={[
              {
                header: 'FROM USER',
                accessor: (r: any) =>
                  r.source_user ? (
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center">
                        <UserIcon className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-bold text-white text-xs">{r.source_user.username}</div>
                        <div className="text-[10px] text-blue-300">ID: {r.source_user.uid}</div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">System</span>
                  ),
              },
              {
                header: 'AMOUNT',
                accessor: (r: any) => (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-bold text-xs">
                      {Number(r.amount).toFixed(2)} USDT
                    </span>
                    <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
                  </span>
                ),
              },
              {
                header: 'REMARK',
                accessor: (r: any) => (
                  <span className="inline-block px-3 py-1 rounded-lg bg-purple-500/15 border border-purple-400/25 text-purple-200 text-xs">
                    {r.remark}
                  </span>
                ),
                searchValue: (r: any) => r.remark,
              },
              {
                header: 'DATE',
                accessor: (r: any) => (
                  <span className="text-xs text-slate-300">{new Date(r.created_at).toLocaleString()}</span>
                ),
              },
            ]}
          />
        </div>
      </div>
    </Layout>
  );
};

export const GeneralIncomeReport: React.FC = () => {
  const [range, setRange] = useState('overall');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [report, setReport] = useState<any>(null);

  const load = (targetRange = range) => {
    const params: Record<string, string> = { range: targetRange };
    if (targetRange === 'custom') {
      if (fromDate) params.from_date = fromDate;
      if (toDate) params.to_date = toDate;
    }
    api.get('/income/report', { params }).then((res) => setReport(res.data));
  };

  useEffect(() => {
    load('overall');
  }, []);

  return (
    <Layout>
      <div className="space-y-5 animate-fade-up">
        <div className="ultra-glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">General Income Report</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">Combined overview of all crypto binary income streams</p>
          </div>
          <a
            href="/api/income/export"
            className="teal-pill-btn rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </a>
        </div>

        <div className="ultra-glass-card rounded-2xl p-5 flex flex-wrap items-center gap-2">
          {[
            { id: 'overall', label: 'Overall' },
            { id: 'today', label: 'Today' },
            { id: 'yesterday', label: 'Yesterday' },
            { id: 'last_7_days', label: 'Last 7 Days' },
            { id: 'custom', label: 'Custom' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setRange(r.id);
                if (r.id !== 'custom') load(r.id);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                range === r.id ? 'teal-pill-btn' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {r.label}
            </button>
          ))}
          {range === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-lg bg-black/25 border border-white/15 px-3 py-1.5 text-xs text-white" />
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-lg bg-black/25 border border-white/15 px-3 py-1.5 text-xs text-white" />
              <button type="button" onClick={() => load('custom')} className="teal-pill-btn rounded-lg px-3 py-1.5 text-xs">Apply</button>
            </div>
          )}
        </div>

        <div className="ultra-glass-card rounded-2xl p-6">
          <DataTable
            data={report?.logs || []}
            columns={[
              { header: 'TYPE', accessor: (r: any) => <span className="uppercase text-xs font-bold text-[#37d4c7]">{r.type}</span> },
              { header: 'AMOUNT', accessor: (r: any) => <span className="font-bold text-emerald-400">+{Number(r.amount).toFixed(2)} USDT</span> },
              { header: 'REMARK', accessor: (r: any) => <span className="text-xs text-slate-200">{r.remark}</span> },
              { header: 'DATE', accessor: (r: any) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
            ]}
          />
        </div>
      </div>
    </Layout>
  );
};
