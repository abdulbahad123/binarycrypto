import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, History, ShieldCheck, TrendingUp } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { Column, DataTable } from '../components/DataTable';

const statusBadge = (status: string) => {
  const isOk = status === 'Completed' || status === 'Active' || status === 'Approved';
  const cls = isOk
    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    : status === 'Pending'
    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    : 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cls}`}>
      {isOk && <CheckCircle2 className="w-3 h-3" />}
      {isOk && status === 'Completed' ? 'Approved' : status}
    </span>
  );
};

export const HistoryPage: React.FC<{
  mode: 'add-fund' | 'fund-request' | 'transfer' | 'convert' | 'orders' | 'withdrawals';
}> = ({ mode }) => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const configMap: Record<
    typeof mode,
    { title: string; subtitle?: string; endpoint: string; dataKey: string; columns: Column<any>[] }
  > = {
    'add-fund': {
      title: 'Add Fund History (Web3 Crypto)',
      endpoint: '/fund/add-history',
      dataKey: 'deposits',
      columns: [
        { header: 'USDT', accessor: (r) => <span className="font-bold text-emerald-400">{Number(r.amount_usdt).toFixed(4)} USDT</span> },
        { header: 'USDT CREDIT', accessor: (r) => <span>{Number(r.amount_inr).toLocaleString()}</span> },
        { header: 'TX HASH', accessor: (r) => <code className="text-[11px] text-slate-300">{r.tx_hash?.slice(0, 18)}...</code> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    'fund-request': {
      title: 'Fund Request History',
      endpoint: '/fund-request/history',
      dataKey: 'requests',
      columns: [
        { header: 'METHOD', accessor: (r) => <span>{r.payment_method} ({r.payment_type})</span> },
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold">{Number(r.amount_inr).toLocaleString()}</span> },
        { header: 'TX REF', accessor: (r) => <code className="text-xs">{r.tx_hash}</code> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    transfer: {
      title: 'Transfer Fund History',
      endpoint: '/fund/transfer-history',
      dataKey: 'transfers',
      columns: [
        { header: 'FROM', accessor: (r) => <span>{r.from_user?.username || r.from_user_id}</span> },
        { header: 'TO', accessor: (r) => <span>{r.to_user?.username || r.to_user_id}</span> },
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold text-indigo-300">{Number(r.amount).toLocaleString()}</span> },
        { header: 'REMARK', accessor: (r) => <span className="text-xs text-slate-300">{r.remark}</span> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    convert: {
      title: 'Fund Convert History',
      endpoint: '/fund/convert-history',
      dataKey: 'converts',
      columns: [
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold text-emerald-400">{Number(r.amount).toLocaleString()}</span> },
        { header: 'REMARK', accessor: (r) => <span>{r.remark}</span> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
    orders: {
      title: 'Orders History',
      subtitle: 'Track all your investment transactions in one place',
      endpoint: '/orders',
      dataKey: 'orders',
      columns: [
        { header: '#', accessor: (_r, idx) => <span className="text-slate-400 font-medium">{idx + 1}</span> },
        {
          header: 'Transaction',
          searchValue: (r) => `${r.package_name || ''} ${r.order_id || r.id || ''}`,
          accessor: (r, idx) => {
            const isRetopup = idx < rows.length - 1;
            return (
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
                    isRetopup
                      ? 'bg-amber-500/10 border-amber-400/25 text-amber-400'
                      : 'bg-blue-500/10 border-blue-400/25 text-blue-400'
                  }`}
                >
                  {isRetopup ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                </div>
                <div>
                  <div className="font-bold text-white text-xs">{r.package_name || (isRetopup ? 'Retopup' : 'Topup')}</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    Order ID: {r.order_id || `AMRS${String(r.id || '').padStart(8, '0')}`}
                  </div>
                </div>
              </div>
            );
          },
        },
        {
          header: 'Amount',
          accessor: (r) => (
            <span className="font-bold text-white">
              {Number(r.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
            </span>
          ),
        },
        {
          header: 'Date & Time',
          accessor: (r) => (
            <span className="text-xs text-slate-300 whitespace-nowrap">
              {new Date(r.created_at).toLocaleString(undefined, {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          ),
        },
        { header: 'Status', accessor: (r) => statusBadge(r.status) },
      ],
    },
    withdrawals: {
      title: 'Withdrawal Report (Crypto Payouts)',
      endpoint: '/withdrawals',
      dataKey: 'withdrawals',
      columns: [
        { header: 'AMOUNT', accessor: (r) => <span className="font-bold">{Number(r.amount_inr).toLocaleString()}</span> },
        { header: 'FEE', accessor: (r) => <span className="text-rose-400">{Number(r.fee_inr).toFixed(2)}</span> },
        { header: 'USDT SENT', accessor: (r) => <span className="font-bold text-emerald-400">{Number(r.amount_usdt).toFixed(4)} USDT</span> },
        { header: 'WALLET', accessor: (r) => <code className="text-[11px]">{r.destination_address?.slice(0, 12)}...</code> },
        { header: 'TX HASH', accessor: (r) => <code className="text-[11px] text-slate-400">{r.tx_hash ? `${r.tx_hash.slice(0, 14)}...` : 'Pending'}</code> },
        { header: 'STATUS', accessor: (r) => statusBadge(r.status) },
        { header: 'DATE', accessor: (r) => <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</span> },
      ],
    },
  };

  const cfg = configMap[mode];

  useEffect(() => {
    setLoading(true);
    api.get(cfg.endpoint).then((res) => {
      setRows(res.data[cfg.dataKey] || []);
      setLoading(false);
    });
  }, [mode]);

  if (mode === 'orders') {
    const totalInvested = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    return (
      <Layout title="Orders History">
        <div className="space-y-6 animate-fade-up">
          {/* Header Card */}
          <div className="ultra-glass-card rounded-[24px] p-6 sm:p-7">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-400 tracking-tight">Orders History</h1>
            <p className="mt-1 text-sm text-slate-300">Track all your investment transactions in one place</p>
          </div>

          {/* Total Invested Amount Card */}
          <div className="ultra-glass-card rounded-[24px] p-6 max-w-md flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-400">Total Invested Amount</div>
              <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white">
                {totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
              </div>
            </div>
            <div className="w-11 h-11 rounded-full border border-blue-400/35 bg-blue-500/10 flex items-center justify-center text-white shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          {/* Transaction History Table Card */}
          <div className="ultra-glass-card rounded-[24px] p-6 space-y-5">
            <div className="border-b border-white/15 pb-4">
              <div className="flex items-center gap-2.5">
                <History className="w-5 h-5 text-white" />
                <h2 className="text-lg font-bold text-blue-400">Transaction History</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">All your investment orders in chronological order</p>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">Loading orders...</div>
            ) : (
              <DataTable data={rows} columns={cfg.columns} emptyMessage="No investment orders found." />
            )}
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> All transactions are secured and encrypted
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={cfg.title}>
      <div className="glass-card rounded-2xl p-5">
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-400">Loading records...</div>
        ) : (
          <DataTable data={rows} columns={cfg.columns} />
        )}
      </div>
    </Layout>
  );
};
