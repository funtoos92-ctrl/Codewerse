import React, { useState } from 'react';
import { UserCheck, Star, Calendar, MessageSquare, Clock, Filter, Search, CheckCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MENTORS = [
  { id: 1, name: 'Arjun Sharma', role: 'Senior SDE @ Google', avatar: 'A', rating: 4.9, sessions: 142, specialties: ['DSA', 'System Design', 'Python'], available: true, slots: ['Mon 7PM', 'Wed 7PM', 'Sat 11AM'], bio: '7 years at Google. Helped 140+ engineers crack FAANG interviews. Specialize in system design and DP.' },
  { id: 2, name: 'Priya Mehta', role: 'Full Stack Lead @ Microsoft', avatar: 'P', rating: 4.8, sessions: 97, specialties: ['React', 'Node.js', 'Interviews'], available: true, slots: ['Tue 8PM', 'Thu 8PM', 'Sun 10AM'], bio: 'Full Stack engineer with expertise in modern web. Passionate about clean architecture and code reviews.' },
  { id: 3, name: 'Raj Krishnan', role: 'ML Engineer @ Amazon', avatar: 'R', rating: 4.7, sessions: 65, specialties: ['Machine Learning', 'Python', 'DSA'], available: false, slots: ['Fri 7PM', 'Sat 3PM'], bio: 'ML Engineer at Amazon AWS. Can help with both algorithmic thinking and machine learning fundamentals.' },
  { id: 4, name: 'Sarah Chen', role: 'Backend Architect @ Netflix', avatar: 'S', rating: 5.0, sessions: 210, specialties: ['System Design', 'Java', 'Distributed Systems'], available: true, slots: ['Mon 6PM', 'Wed 6PM', 'Sun 4PM'], bio: 'Netflix backend architect. Expert in distributed systems, high availability, and scalability patterns.' },
];

const SESSIONS = [
  { mentor: 'Arjun Sharma', date: 'Apr 28, 8:00 PM', topic: 'Dynamic Programming', status: 'completed', rating: 5 },
  { mentor: 'Priya Mehta', date: 'May 6, 7:00 PM', topic: 'React Patterns Review', status: 'upcoming', rating: null },
];

const MentorMatch = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [bookingSlot, setBookingSlot] = useState(null);
  const [booked, setBooked] = useState(null);
  const [view, setView] = useState('mentors');

  const allSkills = ['All', 'DSA', 'System Design', 'React', 'Node.js', 'Python', 'Machine Learning', 'Java'];
  const filtered = MENTORS.filter(m =>
    (filter === 'All' || m.specialties.includes(filter)) &&
    (m.name.toLowerCase().includes(search.toLowerCase()) || m.specialties.some(s => s.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><UserCheck className="w-6 h-6 text-pink-500"/>Mentor Match</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Book 1:1 sessions with experienced engineers. Real mentorship, real growth.</p>
        </div>
        <div className="flex gap-2">
          {[['mentors', '👥 Find Mentors'], ['sessions', '📅 My Sessions']].map(([v, l]) => (
            <button key={v} onClick={() => setView(v)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${view === v ? 'bg-pink-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{l}</button>
          ))}
        </div>
      </div>

      {view === 'sessions' && (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-900 dark:text-white">My Sessions</h3>
          {SESSIONS.map((s, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 text-white font-black flex items-center justify-center">{s.mentor[0]}</div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">{s.mentor}</div>
                    <div className="text-xs text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3"/>{s.date}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 px-2 py-1 rounded-full">{s.topic}</span>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${s.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>{s.status}</span>
                  {s.rating && <div className="flex items-center gap-0.5">{Array.from({ length: s.rating }, (_, i) => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400"/>)}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'mentors' && (
        <>
          <div className="flex gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or skill..."
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 text-gray-800 dark:text-slate-200" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-0.5">
              {allSkills.map(s => (
                <button key={s} onClick={() => setFilter(s)} className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all ${filter === s ? 'bg-pink-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{s}</button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {filtered.map((m, i) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 hover:border-pink-200 dark:hover:border-pink-800 hover:shadow-lg transition-all cursor-pointer"
                onClick={() => setSelected(selected?.id === m.id ? null : m)}>
                <div className="flex items-start gap-4">
                  <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 to-violet-600 text-white font-black text-xl flex items-center justify-center">{m.avatar}</div>
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 ${m.available ? 'bg-emerald-400' : 'bg-gray-300'}`}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-gray-900 dark:text-white">{m.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{m.role}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-amber-400 text-amber-400"/><span className="text-xs font-bold text-amber-600">{m.rating}</span></div>
                      <span className="text-xs text-gray-400">{m.sessions} sessions</span>
                    </div>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {m.specialties.map(s => <span key={s} className="text-[10px] bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-400 px-2 py-0.5 rounded-full font-semibold">{s}</span>)}
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {selected?.id === m.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
                        <p className="text-xs text-gray-600 dark:text-slate-300 mb-4">{m.bio}</p>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Available Slots</p>
                        <div className="flex gap-2 flex-wrap mb-4">
                          {m.slots.map(slot => (
                            <button key={slot} onClick={e => { e.stopPropagation(); setBookingSlot(slot); }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${bookingSlot === slot ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-400' : 'border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:border-pink-300'}`}>
                              <Calendar className="w-3 h-3 inline mr-1"/>{slot}
                            </button>
                          ))}
                        </div>
                        {booked?.mentorId === m.id ? (
                          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-bold">
                            <CheckCircle className="w-4 h-4"/>Session booked for {booked.slot}!
                          </div>
                        ) : (
                          <button onClick={e => { e.stopPropagation(); if (bookingSlot) setBooked({ mentorId: m.id, slot: bookingSlot }); }}
                            disabled={!bookingSlot} className="w-full py-2.5 bg-pink-600 text-white rounded-xl text-sm font-bold hover:bg-pink-700 disabled:opacity-40 transition-colors flex items-center justify-center gap-2">
                            <Calendar className="w-4 h-4"/>Book Session
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
export default MentorMatch;
