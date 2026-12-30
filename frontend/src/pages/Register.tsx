import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Circle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    sponsor_id: params.get('ref') || '1234567',
    side: params.get('side') === 'right' ? 'right' : 'left',
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirmation: '',
    agree_terms: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const rules = useMemo(
    () => [
      { label: 'At least 8 characters', ok: form.password.length >= 8 },
      { label: 'One uppercase letter', ok: /[A-Z]/.test(form.password) },
      { label: 'One lowercase letter', ok: /[a-z]/.test(form.password) },
      { label: 'One number', ok: /[0-9]/.test(form.password) },
      { label: 'One special character (@$!%*?&)', ok: /[@$!%*?&#^()_+=-]/.test(form.password) },
    ],
    [form.password]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard/user');
    } catch (err: any) {
      const firstErr =
        err.response?.data?.errors &&
        (Object.values(err.response.data.errors)[0] as string[])?.[0];
      setError(firstErr || err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen binary-aura-bg flex items-center justify-center p-4 py-10 overflow-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[10%] left-[8%] w-28 h-28 rounded-full bg-purple-600/20 blur-[2px]" />
        <div className="absolute top-[30%] right-[16%] w-32 h-32 rounded-full bg-gradient-to-br from-purple-500/20 to-amber-400/15 blur-[2px]" />
        <div className="absolute bottom-[12%] right-[8%] w-36 h-36 rounded-full bg-gradient-to-tr from-amber-500/15 to-teal-400/20 blur-[2px]" />
      </div>
      <div className="relative z-10 w-full max-w-lg ultra-glass-card rounded-3xl p-7 sm:p-8 space-y-5 animate-fade-up">
        <div className="text-center space-y-1.5">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#60a5fa] via-[#38bdf8] to-[#37d4c7] bg-clip-text text-transparent">
            Create Account
          </h1>
          <p className="text-xs text-slate-300">Join Binary Crypto &amp; get an instant BEP20 Test Wallet</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Sponsor ID</label>
              <input
                type="text"
                value={form.sponsor_id}
                onChange={(e) => setForm({ ...form, sponsor_id: e.target.value })}
                placeholder="1234567"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Binary Position</label>
              <select
                value={form.side}
                onChange={(e) => setForm({ ...form, side: e.target.value as 'left' | 'right' })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="left" className="bg-slate-900">Left Side</option>
                <option value="right" className="bg-slate-900">Right Side</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">First Name</label>
              <input
                type="text"
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Last Name</label>
              <input
                type="text"
                required
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Password</label>
              <div className="flex items-stretch rounded-xl bg-white/5 border border-white/10 focus-within:border-amber-400/80 overflow-hidden">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="px-3 border-l border-white/10 text-amber-400 hover:bg-white/5 transition flex items-center justify-center"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Confirm Password</label>
              <div className="flex items-stretch rounded-xl bg-white/5 border border-white/10 focus-within:border-amber-400/80 overflow-hidden">
                <input
                  type={showConfirmPass ? 'text' : 'password'}
                  required
                  value={form.password_confirmation}
                  onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                  className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((s) => !s)}
                  className="px-3 border-l border-white/10 text-amber-400 hover:bg-white/5 transition flex items-center justify-center"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {rules.map((r) => (
              <div key={r.label} className="flex items-center gap-1.5 text-[11px]">
                {r.ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}
                <span className={r.ok ? 'text-emerald-300' : 'text-slate-400'}>{r.label}</span>
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.agree_terms}
              onChange={(e) => setForm({ ...form, agree_terms: e.target.checked })}
              className="rounded border-white/20 bg-white/5 text-indigo-600"
            />
            <span>I agree to the Terms of Service and Privacy Policy</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full btn-gradient-signin text-sm disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'SIGN UP'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
};
