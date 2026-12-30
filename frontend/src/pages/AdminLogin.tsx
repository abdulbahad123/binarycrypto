import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminLogin: React.FC = () => {
  const { login, demoLogin, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const u = await login(email, password);
      if (u.role !== 'admin') {
        await logout();
        setError('Access denied: Admin credentials required.');
        return;
      }
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Admin login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAdmin = async () => {
    setError(null);
    setLoading(true);
    try {
      await demoLogin('admin');
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Demo admin login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen binary-aura-bg flex items-center justify-center p-4 overflow-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[12%] left-[10%] w-28 h-28 rounded-full bg-purple-600/20 blur-[2px]" />
        <div className="absolute top-[30%] right-[18%] w-32 h-32 rounded-full bg-gradient-to-br from-purple-500/20 to-amber-400/15 blur-[2px]" />
        <div className="absolute bottom-[12%] right-[8%] w-36 h-36 rounded-full bg-gradient-to-tr from-amber-500/15 to-teal-400/20 blur-[2px]" />
      </div>
      <div className="relative z-10 w-full max-w-[440px] ultra-glass-card rounded-3xl p-8 sm:p-9 space-y-6 border border-amber-500/25 animate-fade-up">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/15">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-amber-400 to-[#37d4c7] bg-clip-text text-transparent">
            Admin Portal
          </h1>
          <p className="text-xs text-slate-300">Authorized Administrators Only • Binary Crypto</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Admin Email or Username</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@level4.com"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-semibold text-sm shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all"
          >
            {loading ? 'Signing in...' : 'ADMIN SIGN IN'}
          </button>
        </form>

        <div className="pt-2 border-t border-white/10 space-y-2.5">
          <button
            type="button"
            onClick={handleDemoAdmin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-colors"
          >
            <Shield className="w-3.5 h-3.5" /> Demo Admin Login
          </button>
        </div>
      </div>
    </div>
  );
};
