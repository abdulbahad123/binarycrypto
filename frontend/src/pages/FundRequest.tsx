import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, CloudUpload, Copy, CreditCard, DollarSign, FileText, Send, Wallet } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

export const FundRequest: React.FC = () => {
  const [details, setDetails] = useState<{ usdt_address: string; btc_address: string; usdt_rate: number } | null>(null);
  const [method, setMethod] = useState<'USDT' | 'BTC'>('USDT');
  const [paymentType, setPaymentType] = useState('BEP20 Transfer');
  const [amountInr, setAmountInr] = useState('');
  const [txHash, setTxHash] = useState('');
  const [proof, setProof] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.get('/fund-request/details').then((res) => setDetails(res.data));
  }, []);

  const activeAddress = method === 'USDT' ? details?.usdt_address || '' : details?.btc_address || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('payment_method', method);
      fd.append('payment_type', paymentType);
      fd.append('amount_inr', amountInr);
      fd.append('tx_hash', txHash);
      if (proof) fd.append('proof', proof);

      const { data } = await api.post('/fund-request', fd);
      setMsg(data.message);
      setAmountInr('');
      setTxHash('');
      setProof(null);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Submission failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto ultra-glass-card rounded-3xl overflow-hidden animate-fade-up">
        {/* Top Pink-to-Peach Gradient Banner */}
        <div className="btn-gradient-pink px-6 py-4 flex items-center gap-3">
          <Wallet className="w-6 h-6 text-white" />
          <h1 className="text-lg sm:text-xl font-extrabold uppercase tracking-wide text-white">
            FUND DEPOSIT REQUEST
          </h1>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
            {msg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold">
                {msg}
              </div>
            )}
            {err && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm font-semibold">
                {err}
              </div>
            )}

            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#37d4c7] mb-1.5">
                <CreditCard className="w-4 h-4" /> PAYMENT METHOD
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as 'USDT' | 'BTC')}
                className="w-full rounded-xl border border-blue-500/50 bg-[#120d26] px-4 py-3 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
              >
                <option value="USDT">USDT (BEP20)</option>
                <option value="BTC">BTC Network</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#37d4c7] mb-1.5">
                <CreditCard className="w-4 h-4" /> PAYMENT TYPE
              </label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="w-full rounded-xl border border-blue-500/50 bg-[#120d26] px-4 py-3 text-sm text-white focus:outline-none focus:border-[#37d4c7]"
              >
                <option value="BEP20 Transfer">BEP20 Transfer</option>
                <option value="Direct Wallet Transfer">Direct Wallet Transfer</option>
                <option value="Exchange Withdrawal">Exchange Withdrawal</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#37d4c7] mb-1.5">
                <DollarSign className="w-4 h-4" /> AMOUNT (USDT)
              </label>
              <input
                type="number"
                required
                min="1"
                value={amountInr}
                onChange={(e) => setAmountInr(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#37d4c7]"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#37d4c7] mb-1.5">
                <FileText className="w-4 h-4" /> TRANSACTION REFERENCE
              </label>
              <input
                type="text"
                required
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                placeholder="Enter transaction reference"
                className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#37d4c7]"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#37d4c7] mb-1.5">
                <CloudUpload className="w-4 h-4" /> PAYMENT PROOF
              </label>
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-black/20 p-6 cursor-pointer hover:border-[#37d4c7]/50 transition">
                <CloudUpload className="w-8 h-8 text-blue-400 mb-2" />
                <span className="text-xs text-slate-300 font-medium">
                  {proof ? proof.name : 'Click to upload payment screenshot'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setProof(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient-pink w-full rounded-xl py-3.5 text-sm font-extrabold uppercase tracking-wide inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Submitting...' : 'SUBMIT REQUEST'}
            </button>
          </form>

          {/* Right Payment Details Panel */}
          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-black/20 p-6 flex flex-col items-center justify-center text-center min-h-[340px] space-y-4">
            {activeAddress ? (
              <>
                <div className="p-3 bg-white rounded-2xl">
                  <QRCodeSVG value={activeAddress} size={148} />
                </div>
                <div>
                  <div className="text-base font-bold text-amber-300">Payment Details ({method})</div>
                  <p className="text-xs text-slate-400 mt-1">Send exact {method} amount to the address below</p>
                </div>
                <div className="w-full flex items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2">
                  <span className="text-xs text-slate-200 truncate flex-1">{activeAddress}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(activeAddress);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1600);
                    }}
                    className="teal-pill-btn rounded-lg px-2.5 py-1.5 text-xs inline-flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Wallet className="w-12 h-12 text-slate-600" />
                <div className="text-base font-bold text-amber-300">Payment Details</div>
                <p className="text-xs text-slate-400">Select a payment method to view deposit instructions.</p>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};
