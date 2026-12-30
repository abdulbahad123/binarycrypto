import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDownToLine,
  Award,
  BarChart3,
  Calendar,
  ChevronDown,
  Coins,
  Headphones,
  Home,
  LogOut,
  Menu,
  Network,
  Shield,
  TrendingUp,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavSubItem {
  label: string;
  to: string;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  to?: string;
  items?: NavSubItem[];
}

export const Layout: React.FC<{ children: React.ReactNode; title?: string }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'admin' || location.pathname.startsWith('/admin');

  const navGroups: NavGroup[] = useMemo(() => {
    if (isAdmin) {
      return [
        { id: 'admin-home', label: 'Admin Overview', icon: <Home className="w-5 h-5" />, to: '/admin' },
        { id: 'admin-users', label: 'Manage Users', icon: <UserIcon className="w-5 h-5" />, to: '/admin/users' },
        { id: 'admin-genealogy', label: 'Binary Tree', icon: <Network className="w-5 h-5" />, to: '/admin/genealogy' },
        { id: 'admin-deposits', label: 'Fund Requests', icon: <Coins className="w-5 h-5" />, to: '/admin/deposits' },
        { id: 'admin-withdrawals', label: 'Withdrawals', icon: <ArrowDownToLine className="w-5 h-5" />, to: '/admin/withdrawals' },
        { id: 'admin-tickets', label: 'Support', icon: <Headphones className="w-5 h-5" />, to: '/admin/tickets' },
        { id: 'admin-rewards', label: 'Rewards', icon: <Award className="w-5 h-5" />, to: '/admin/rewards' },
        { id: 'admin-events', label: 'Events', icon: <Calendar className="w-5 h-5" />, to: '/admin/events' },
        { id: 'admin-settings', label: 'Settings', icon: <Shield className="w-5 h-5" />, to: '/admin/settings' },
      ];
    }

    return [
      { id: 'dashboard', label: 'Dashboard', icon: <Home className="w-5 h-5" />, to: '/dashboard/user' },
      {
        id: 'network',
        label: 'Network',
        icon: <Network className="w-5 h-5" />,
        items: [
          { label: 'Direct Members', to: '/direct-users' },
          { label: 'Left Team', to: '/left-team' },
          { label: 'Right Team', to: '/right-team' },
          { label: 'Binary Tree', to: '/tree-view' },
        ],
      },
      {
        id: 'financials',
        label: 'Financials',
        icon: <Coins className="w-5 h-5" />,
        items: [
          { label: 'Fund Request', to: '/user/fundrequest/add' },
          { label: 'Fund Request History', to: '/fund-request/history' },
        ],
      },
      {
        id: 'invest',
        label: 'Invest',
        icon: <TrendingUp className="w-5 h-5" />,
        items: [
          { label: 'Invest Now', to: '/user/topup/index' },
          { label: 'Investment History', to: '/user/order/history' },
        ],
      },
      {
        id: 'withdrawal',
        label: 'Withdrawal',
        icon: <ArrowDownToLine className="w-5 h-5" />,
        items: [
          { label: 'Bank Details', to: '/profile/bank' },
          { label: 'Withdraw Funds', to: '/user/payout' },
          { label: 'Withdrawal Report', to: '/user/my-withdrawals' },
        ],
      },
      {
        id: 'reports',
        label: 'Reports',
        icon: <BarChart3 className="w-5 h-5" />,
        items: [
          { label: 'Referral Income', to: '/income/details/direct' },
          { label: 'Matching Income', to: '/income/details/binary' },
          { label: 'Sponsor Matching Income', to: '/income/details/direct_binary' },
          { label: 'Reward Income', to: '/income/details/reward' },
          { label: 'General Report', to: '/user/income-report' },
        ],
      },
      { id: 'support', label: 'Support', icon: <Headphones className="w-5 h-5" />, to: '/user/support' },
      { id: 'rewards', label: 'Rewards', icon: <Award className="w-5 h-5" />, to: '/user/rank-achievement' },
      { id: 'events', label: 'Events', icon: <Calendar className="w-5 h-5" />, to: '/news-events' },
    ];
  }, [isAdmin]);

  const handleLogout = async () => {
    await logout();
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  const isGroupActive = (g: NavGroup) => {
    if (g.to) return location.pathname === g.to;
    return g.items?.some((it) => location.pathname === it.to) || false;
  };

  return (
    <div className="min-h-screen binary-aura-bg text-white flex flex-col">
      {/* Top Horizontal Navigation Bar */}
      <header
        className="sticky top-0 z-40 border-b border-white/10 backdrop-blur-xl"
        style={{ background: 'rgba(15, 10, 30, 0.98)' }}
      >
        <div className="max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3">
          {/* Mobile menu toggle */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl border border-white/10 bg-white/5 text-slate-200"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to={isAdmin ? '/admin' : '/dashboard/user'} className="font-extrabold text-sm tracking-wide text-[#37d4c7]">
              BINARY CRYPTO
            </Link>
          </div>

          {/* Desktop Horizontal Nav */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-1 min-w-0">
            {navGroups.map((g) => {
              const active = isGroupActive(g);
              if (g.to) {
                return (
                  <Link
                    key={g.id}
                    to={g.to}
                    className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-xl text-[13px] xl:text-[14px] font-semibold transition whitespace-nowrap shrink-0 ${
                      active
                        ? 'teal-pill-btn'
                        : 'text-slate-200 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {g.icon}
                    <span>{g.label}</span>
                  </Link>
                );
              }

              return (
                <div
                  key={g.id}
                  className="relative shrink-0"
                  onMouseEnter={() => setOpenDropdown(g.id)}
                  onMouseLeave={() => setOpenDropdown((cur) => (cur === g.id ? null : cur))}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown((cur) => (cur === g.id ? null : g.id))}
                    className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-xl text-[13px] xl:text-[14px] font-semibold transition whitespace-nowrap shrink-0 ${
                      active
                        ? 'teal-pill-btn'
                        : 'text-slate-200 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {g.icon}
                    <span>{g.label}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-75" />
                  </button>

                  {openDropdown === g.id && (
                    <div className="absolute left-0 top-full pt-1.5 z-50 min-w-[215px]">
                      <div className="rounded-2xl border border-white/10 bg-[#140e28]/98 p-2 shadow-2xl backdrop-blur-xl">
                        {g.items?.map((sub) => (
                          <Link
                            key={sub.to}
                            to={sub.to}
                            onClick={() => setOpenDropdown(null)}
                            className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                              location.pathname === sub.to
                                ? 'bg-[#37d4c7]/20 text-[#37d4c7]'
                                : 'text-slate-300 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

          </nav>

          {/* Right Actions: Logout + Profile Pill */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[13px] xl:text-[14px] font-semibold text-rose-400 hover:bg-rose-500/10 transition whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
            <Link
              to={isAdmin ? '/admin' : '/user/profile'}
              className="inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3 py-1.5 hover:border-[#37d4c7]/40 transition shrink-0"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#37d4c7] to-purple-600 flex items-center justify-center text-xs font-extrabold text-[#062124]">
                {(user?.username || 'U').slice(0, 1).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-bold text-white">{user?.first_name || 'User'}</div>
                <div className="text-[10px] text-[#37d4c7] font-semibold">{user?.username || 'AMRS1234567'}</div>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#120c24] border-r border-white/10 p-4 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <span className="font-extrabold text-sm text-[#37d4c7]">BINARY CRYPTO</span>
                <button type="button" onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg bg-white/5 text-slate-300">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                {navGroups.map((g) => (
                  <div key={g.id}>
                    {g.to ? (
                      <Link
                        to={g.to}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold ${
                          isGroupActive(g) ? 'teal-pill-btn' : 'text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        {g.icon}
                        <span>{g.id === 'events' ? 'News & Events' : g.label}</span>
                      </Link>
                    ) : (
                      <div className="pt-2">
                        <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          {g.icon} {g.label}
                        </div>
                        <div className="space-y-0.5 pl-3">
                          {g.items?.map((sub) => (
                            <Link
                              key={sub.to}
                              to={sub.to}
                              onClick={() => setMobileOpen(false)}
                              className={`block px-3 py-2 rounded-lg text-xs font-semibold ${
                                location.pathname === sub.to ? 'bg-[#37d4c7]/15 text-[#37d4c7]' : 'text-slate-300 hover:bg-white/5'
                              }`}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-500/15 text-rose-300 text-xs font-bold"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1660px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  );
};
