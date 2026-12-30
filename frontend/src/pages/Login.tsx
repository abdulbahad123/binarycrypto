import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const { login, demoLogin, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const u = await login(email, password);
      if (u.role === 'admin') {
        await logout();
        setError('Please use /admin/login to sign in as Admin.');
        return;
      }
      navigate('/dashboard/user');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoUser = async () => {
    setError(null);
    setLoading(true);
    try {
      await demoLogin('user');
      navigate('/dashboard/user');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Demo login failed. Ensure database is seeded.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen binary-aura-bg flex items-center justify-center p-4 overflow-hidden">
      {/* Floating Glowing Orbs matching Reference */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[10%] left-[8%] w-28 h-28 rounded-full bg-purple-600/20 blur-[2px]" />
        <div className="absolute top-[48%] left-[28%] w-14 h-14 rounded-full bg-blue-500/20 blur-[1px]" />
        <div className="absolute bottom-[14%] left-[15%] w-24 h-24 rounded-full bg-fuchsia-600/15 blur-[2px]" />
        <div className="absolute top-[30%] right-[20%] w-32 h-32 rounded-full bg-gradient-to-br from-purple-500/20 to-amber-400/15 blur-[2px]" />
        <div className="absolute bottom-[12%] right-[6%] w-36 h-36 rounded-full bg-gradient-to-tr from-amber-500/15 to-teal-400/20 blur-[2px]" />
        <div className="absolute bottom-[4%] left-[34%] w-36 h-36 rounded-full bg-rose-500/15 blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-[440px] ultra-glass-card rounded-3xl p-8 sm:p-9 space-y-6 animate-fade-up">
        {/* Brand + Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-2 text-sm font-extrabold tracking-wide text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.45)]">
            <span className="w-4 h-4 rounded-full border-2 border-white/80 inline-block" />
            <span>Binary Crypto</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#60a5fa] via-[#38bdf8] to-[#37d4c7] bg-clip-text text-transparent">
            Welcome Back
          </h1>
          <p className="text-xs text-slate-300">Please sign in to your account</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 mb-1.5">
              <User className="w-3.5 h-3.5" /> Username
            </label>
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@gmail.com"
              className="w-full rounded-xl bg-[#251f42]/90 border border-white/15 px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-400/80 transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <Lock className="w-3.5 h-3.5" /> Password
              </label>
              <span className="text-[11px] font-semibold text-amber-400/90">Forgot Password?</span>
            </div>
            <div className="flex items-stretch rounded-xl bg-[#251f42]/90 border border-white/15 focus-within:border-amber-400/80 overflow-hidden transition">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="px-3.5 border-l border-white/10 text-amber-400 hover:bg-white/5 transition flex items-center justify-center"
                aria-label="Toggle password visibility"
              >
                {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full btn-gradient-signin text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="pt-2 border-t border-white/10 space-y-2.5">
          <button
            type="button"
            onClick={handleDemoUser}
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#37d4c7]/10 hover:bg-[#37d4c7]/20 border border-[#37d4c7]/30 text-[#37d4c7] text-xs font-semibold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" /> Demo User Login
          </button>
        </div>

        <p className="text-center text-xs text-slate-300 pt-1">
          New on our platform?{' '}
          <Link to="/register" className="text-amber-400 hover:text-amber-300 font-semibold">
            Create an account →
          </Link>
        </p>
      </div>
    </div>
  );
};
