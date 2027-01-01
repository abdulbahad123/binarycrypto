import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, Lock, MessageSquare, Send, ShoppingBag, X } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

export const DemoModals: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [showRestricted, setShowRestricted] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [source, setSource] = useState<string>('popup');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isAuthOrParentPage =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/admin/login') ||
    location.pathname.startsWith('/register') ||
    location.pathname.startsWith('/parentadmin');

  // Show enquiry popup automatically 1 minute after entering User or Admin panel
  const isLoggedIn = Boolean(user);
  const userRole = user?.role || 'user';

  useEffect(() => {
    if (!isLoggedIn || isAuthOrParentPage) return;
    if (sessionStorage.getItem('enquiry_popup_shown') === '1') return;

    const timer = setTimeout(() => {
      sessionStorage.setItem('enquiry_popup_shown', '1');
      setSource(userRole === 'admin' ? 'admin_panel' : 'user_panel');
      setSubmitted(false);
      setError('');
      setShowEnquiry(true);
    }, 60000);

    return () => clearTimeout(timer);
  }, [isLoggedIn, isAuthOrParentPage, userRole]);

  // Listen for restricted CRUD attempts & manual enquiry triggers
  useEffect(() => {
    const onRestricted = () => setShowRestricted(true);
    const onOpenEnquiry = () => {
      setSource('restriction_popup');
      setSubmitted(false);
      setError('');
      setShowEnquiry(true);
    };
    window.addEventListener('demo-restricted', onRestricted);
    window.addEventListener('open-enquiry', onOpenEnquiry);
    return () => {
      window.removeEventListener('demo-restricted', onRestricted);
      window.removeEventListener('open-enquiry', onOpenEnquiry);
    };
  }, []);

  const handleOpenEnquiryFromRestriction = () => {
    setShowRestricted(false);
    setSource('restriction_popup');
    setSubmitted(false);
    setError('');
    setShowEnquiry(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/enquiries', { name, email, phone, company, message, source });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Testing Software / CRUD Restricted Modal */}
      {showRestricted && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="ultra-glass-card relative w-full max-w-md rounded-3xl p-6 sm:p-7 text-center animate-fade-up">
            <button
              type="button"
              onClick={() => setShowRestricted(false)}
              className="absolute right-4 top-4 rounded-full bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/25 to-rose-500/25 border border-amber-400/35 text-amber-300 shadow-lg">
              <Lock className="h-7 w-7" />
            </div>

            <h3 className="text-xl font-extrabold text-white">Testing Software — Restricted</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              This is a <strong className="text-amber-300">testing / demo version</strong> of the software.
              Create, Edit, Update, and Delete (CRUD) operations are disabled. To use full features, please buy the software.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={handleOpenEnquiryFromRestriction}
                className="btn-gradient-pink inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
              >
                <ShoppingBag className="h-4 w-4" /> Buy Software / Enquire
              </button>
              <button
                type="button"
                onClick={() => setShowRestricted(false)}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enquiry Form Popup */}
      {showEnquiry && (
        <div className="fixed inset-0 z-[10060] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="ultra-glass-card relative w-full max-w-lg rounded-3xl p-6 sm:p-7 animate-fade-up">
            <button
              type="button"
              onClick={() => setShowEnquiry(false)}
              className="absolute right-4 top-4 rounded-full bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-extrabold text-white">Enquiry Submitted!</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Thank you for your interest. Our team will contact you shortly with pricing and full deployment details.
                </p>
                <button
                  type="button"
                  onClick={() => setShowEnquiry(false)}
                  className="teal-pill-btn mt-6 rounded-xl px-6 py-2.5 text-sm"
                >
                  Continue Exploring
                </button>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#752878] via-[#cd1a7e] to-[#fdaea1] text-white shadow-lg">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-white">Buy / Request Full Software</h3>
                    <p className="text-xs text-slate-300">Share your details and our team will reach out quickly.</p>
                  </div>
                </div>

                {error && (
                  <div className="mb-3 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">Email *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">Phone / WhatsApp</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 ..."
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">Company (Optional)</label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company name"
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-300">Message / Requirement *</label>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="I would like to buy this Binary Crypto MLM software..."
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#37d4c7] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowEnquiry(false)}
                      className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                    >
                      Later
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="teal-pill-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
