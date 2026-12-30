import React, { useEffect, useState } from 'react';
import { ArrowRight, CalendarX2, X } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

export const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    api.get('/events').then((res) => setEvents(res.data.events || []));
  }, []);

  const newsItems = events.filter((e) => e.category === 'Release' || e.id === 1 || e.id === 2);
  const upcomingEvents = events.filter((e) => e.category === 'Summit' || e.category === 'Webinar');

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
        {/* Centered Gradient Banner */}
        <div className="ultra-glass-card rounded-3xl py-8 px-6 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            News &amp; <span className="bg-gradient-to-r from-[#37d4c7] to-purple-400 bg-clip-text text-transparent">Events</span>
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Stay informed with our latest updates and upcoming activities
          </p>
        </div>

        {/* Latest News Timeline */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-extrabold text-white border-b-2 border-[#37d4c7] pb-1">Latest News</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-amber-400/50 via-purple-500/40 to-transparent" />
          </div>

          <div className="space-y-5">
            {(newsItems.length > 0 ? newsItems : events).map((item) => (
              <div key={item.id} className="flex items-stretch gap-4 sm:gap-6">
                {/* Vertical Timeline Rail */}
                <div className="flex flex-col items-center shrink-0 w-16 sm:w-20">
                  <div className="w-3.5 h-3.5 rounded-full bg-purple-400 ring-4 ring-purple-500/25 mt-3" />
                  <div className="text-center mt-2">
                    <div className="text-xs font-bold text-blue-300">{item.date}</div>
                  </div>
                  <div className="w-0.5 flex-1 bg-gradient-to-b from-purple-400 to-[#37d4c7] mt-2 rounded-full" />
                </div>

                {/* Gold-Bordered News Card */}
                <div className="flex-1 ultra-glass-card rounded-2xl p-5 border border-amber-400/35 hover:border-amber-400/65 transition">
                  <h3 className="text-base font-bold text-amber-300 mb-1.5">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">{item.summary}</p>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="teal-pill-btn rounded-full px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    Read More <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-extrabold text-white border-b-2 border-purple-400 pb-1">Upcoming Events</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-amber-400/50 via-purple-500/40 to-transparent" />
          </div>

          {upcomingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingEvents.map((ev) => (
                <div key={ev.id} className="ultra-glass-card rounded-2xl p-5 border border-purple-400/25 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold bg-[#37d4c7]/15 text-[#37d4c7] border border-[#37d4c7]/30 mb-2">
                      {ev.category}
                    </span>
                    <h3 className="text-base font-bold text-white">{ev.title}</h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{ev.summary}</p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex justify-between text-xs text-slate-400">
                    <span>{ev.date}</span>
                    <span className="text-purple-300 font-semibold">{ev.location}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-12 text-center">
              <CalendarX2 className="w-9 h-9 text-[#37d4c7] mx-auto mb-2 opacity-80" />
              <div className="text-sm text-slate-400">No upcoming events scheduled</div>
            </div>
          )}
        </div>

        {/* Read More Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="ultra-glass-card rounded-3xl max-w-lg w-full p-6 space-y-4 border border-[#37d4c7]/30">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#37d4c7]">{selected.date} • {selected.location}</span>
                  <h3 className="text-xl font-bold text-white mt-1">{selected.title}</h3>
                </div>
                <button type="button" onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/5 text-slate-300">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{selected.summary}</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
