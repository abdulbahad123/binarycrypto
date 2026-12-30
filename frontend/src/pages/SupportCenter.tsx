import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headphones,
  Hourglass,
  Info,
  Mail,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  Send,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export const SupportCenter: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState({
    name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'User',
    email: user?.email || '',
    subject: 'Support Request',
    description: '',
  });
  const [activeTicket, setActiveTicket] = useState<any>(null);
  const [replyText, setReplyText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const load = async () => {
    const res = await api.get('/support/tickets');
    setData(res.data);
    if (activeTicket) {
      const updated = (res.data.tickets || []).find((t: any) => t.id === activeTicket.id);
      if (updated) setActiveTicket(updated);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.post('/support/tickets', form);
    setMsg(res.data.message || 'Ticket submitted!');
    setForm({ ...form, description: '' });
    await load();
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    await api.post(`/support/tickets/${activeTicket.id}/reply`, { message: replyText });
    setReplyText('');
    await load();
  };

  const tickets = data?.tickets || [];
  const filteredTickets = tickets.filter((t: any) =>
    `${t.ticket_number} ${t.description} ${t.status}`.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const latestTicket = tickets[0] || null;
  const counts = data?.counts || { Open: 0, Pending: 0, Waiting: 0, Closed: 0 };
  const totalTickets = tickets.length;

  // Support Chat View when a ticket is opened
  if (activeTicket) {
    const messages = activeTicket.messages || [];
    return (
      <Layout>
        <div className="space-y-5 animate-fade-up">
          {/* Chat Banner */}
          <div className="ultra-glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                <span className="text-blue-400">Ticket #{activeTicket.ticket_number}</span> - Support Chat
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Chat with our support team regarding your issue</p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-blue-500/15 border border-blue-400/30 text-center">
              <div className="text-[10px] text-slate-400">Status</div>
              <div className="text-sm font-bold text-blue-300">{activeTicket.status}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Chat Messages Panel */}
            <div className="lg:col-span-8 ultra-glass-card rounded-2xl p-5 flex flex-col justify-between min-h-[460px]">
              <div>
                <div className="flex items-center gap-2 pb-3 border-b border-white/10 text-sm font-bold text-white">
                  <MessageSquare className="w-4 h-4 text-[#37d4c7]" /> Chat Messages
                </div>

                <div className="py-4 space-y-3 max-h-[340px] overflow-y-auto">
                  {messages.map((m: any) => {
                    const isUser = m.sender_role !== 'admin';
                    return (
                      <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 border ${
                            isUser
                              ? 'bg-white/[0.04] border-white/15 text-right'
                              : 'bg-[#37d4c7]/10 border-[#37d4c7]/30 text-left'
                          }`}
                        >
                          <div className="text-[10px] font-bold text-slate-400 mb-1">
                            {isUser ? 'You' : 'Support Admin'}
                          </div>
                          <div className="text-sm text-white">{m.message}</div>
                          <div className="text-[10px] text-slate-500 mt-1">
                            {new Date(m.created_at).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleReply} className="pt-3 border-t border-white/10 flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your message here..."
                  maxLength={500}
                  className="flex-1 rounded-xl border border-white/15 bg-black/25 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#37d4c7]"
                />
                <button type="submit" className="teal-pill-btn rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </form>
            </div>

            {/* Ticket Information Sidebar */}
            <div className="lg:col-span-4 ultra-glass-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-white/10 text-sm font-bold text-white">
                <Info className="w-4 h-4 text-blue-400" /> Ticket Information
              </div>

              <div>
                <div className="text-[11px] text-slate-400 mb-1">Ticket ID</div>
                <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs font-bold text-white">
                  {activeTicket.ticket_number}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 mb-1">Current Status</div>
                <div className="rounded-xl border border-blue-400/35 bg-blue-500/15 px-3 py-2 text-xs font-bold text-blue-300">
                  {activeTicket.status}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 mb-1">Created Date</div>
                <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs text-slate-300">
                  {new Date(activeTicket.created_at).toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl border border-white/10 bg-black/25 p-3">
                  <div className="text-lg font-extrabold text-white">
                    {messages.filter((m: any) => m.sender_role !== 'admin').length}
                  </div>
                  <div className="text-[10px] text-slate-400">Your Messages</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 p-3">
                  <div className="text-lg font-extrabold text-blue-300">
                    {messages.filter((m: any) => m.sender_role === 'admin').length}
                  </div>
                  <div className="text-[10px] text-slate-400">Support Replies</div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTicket(null)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 py-2.5 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Tickets
                </button>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-5 animate-fade-up">
        {/* Top Banner */}
        <div className="ultra-glass-card rounded-2xl p-5 sm:p-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            <span className="text-blue-400">Support</span> Ticket System
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Get assistance from our support team and track your tickets
          </p>
        </div>

        {/* Row 1: Create Ticket + Total Tickets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleCreate} className="lg:col-span-8 ultra-glass-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <PlusCircle className="w-4 h-4 text-[#37d4c7]" /> Create New Support Ticket
            </div>

            {msg && (
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                {msg}
              </div>
            )}

            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1">
                <UserIcon className="w-3.5 h-3.5 text-slate-400" /> Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Description
              </label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your issue in detail"
                className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" className="teal-pill-btn rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5" /> Submit Ticket
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, description: '' })}
                className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </form>

          <div className="lg:col-span-4 ultra-glass-card rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                <Headphones className="w-5 h-5" />
              </span>
              <span className="text-[10px] font-bold tracking-wider text-slate-300">LIVE</span>
            </div>

            <div className="text-center py-6">
              <div className="text-sm font-bold text-white">Total Tickets</div>
              <div className="text-xs text-slate-400">Current Month Count</div>
              <div className="mt-3 text-4xl font-extrabold text-[#37d4c7]">{totalTickets}</div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-white/10 bg-black/25 p-3">
                <div className="text-lg font-extrabold text-blue-400">{counts.Open ?? 0}</div>
                <div className="text-[11px] text-slate-400">Open</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/25 p-3">
                <div className="text-lg font-extrabold text-emerald-400">{counts.Closed ?? 0}</div>
                <div className="text-[11px] text-slate-400">Closed</div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: 4 Status Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ultra-glass-card rounded-2xl p-4 space-y-2 border border-blue-400/20">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs text-slate-400">Open Tickets</div>
                <div className="text-xl font-extrabold text-white">{counts.Open ?? 0}</div>
              </div>
            </div>
            <div className="text-[11px] text-blue-300">Active support requests</div>
          </div>

          <div className="ultra-glass-card rounded-2xl p-4 space-y-2 border border-amber-400/20">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs text-slate-400">Pending Tickets</div>
                <div className="text-xl font-extrabold text-white">{counts.Pending ?? 0}</div>
              </div>
            </div>
            <div className="text-[11px] text-amber-300">Awaiting response</div>
          </div>

          <div className="ultra-glass-card rounded-2xl p-4 space-y-2 border border-yellow-400/20">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-yellow-500/15 text-yellow-400 flex items-center justify-center">
                <Hourglass className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs text-slate-400">Waiting Tickets</div>
                <div className="text-xl font-extrabold text-white">{counts.Waiting ?? 0}</div>
              </div>
            </div>
            <div className="text-[11px] text-yellow-300">On hold status</div>
          </div>

          <div className="ultra-glass-card rounded-2xl p-4 space-y-2 border border-emerald-400/20">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs text-slate-400">Closed Tickets</div>
                <div className="text-xl font-extrabold text-white">{counts.Closed ?? 0}</div>
              </div>
            </div>
            <div className="text-[11px] text-emerald-300">Resolved successfully</div>
          </div>
        </div>

        {/* Row 3: Latest Ticket + Support Tickets Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 ultra-glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white pb-2 border-b border-white/10">
              <Clock className="w-4 h-4 text-slate-300" /> Latest Ticket
            </div>
            {latestTicket ? (
              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Ticket ID</span>
                  <span className="font-bold text-white">{latestTicket.ticket_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Created Time</span>
                  <span className="text-slate-200">{new Date(latestTicket.created_at).toLocaleString()}</span>
                </div>
                <div>
                  <div className="text-slate-400 mb-1">Message</div>
                  <div className="text-slate-200 bg-black/20 rounded-xl p-2.5 border border-white/10">
                    {latestTicket.description}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Status</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold">
                    {latestTicket.status}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                <XCircle className="w-6 h-6 text-slate-500" /> No tickets created yet
              </div>
            )}
          </div>

          <div className="lg:col-span-6 ultra-glass-card rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
              <span className="text-sm font-bold text-white">Support Tickets</span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search tickets..."
                className="rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs text-white placeholder:text-slate-500"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
                    <th className="py-2 px-2">TICKET ID</th>
                    <th className="py-2 px-2">DESCRIPTION</th>
                    <th className="py-2 px-2">STATUS</th>
                    <th className="py-2 px-2 text-right">REPLY</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredTickets.map((t: any) => (
                    <tr key={t.id} className="hover:bg-white/[0.03]">
                      <td className="py-2.5 px-2 font-bold text-white">{t.ticket_number}</td>
                      <td className="py-2.5 px-2 text-slate-300 max-w-[180px] truncate">{t.description}</td>
                      <td className="py-2.5 px-2">
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[10px]">
                          {t.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveTicket(t)}
                          className="text-[#37d4c7] hover:underline font-bold"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500">No matching tickets</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
