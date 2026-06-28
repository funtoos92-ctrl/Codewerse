import React, { useState, useEffect } from 'react';
import { 
  Users, Zap, Target, MessageSquare, 
  MapPin, Clock, ArrowRight, UserPlus, 
  Star, ShieldCheck, Search, Filter, Loader2, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const MOCK_PARTNERS = [
  {
    id: 1,
    name: 'Sarah Chen',
    title: 'Senior React Developer',
    location: 'Singapore',
    experience: '6 yrs',
    languages: ['TypeScript', 'Node.js', 'Go'],
    skills: { quality: 92, performance: 88, security: 75 },
    bio: 'Passionate about building scalable distributed systems and mentoring junior developers.',
    availability: 'Available Now',
    matchScore: 98,
    avatar: 'S',
    color: '#6366f1'
  },
  {
    id: 2,
    name: 'Alex Rivera',
    title: 'Python Specialist',
    location: 'Berlin, DE',
    experience: '4 yrs',
    languages: ['Python', 'Rust', 'PostgreSQL'],
    skills: { quality: 85, performance: 94, security: 90 },
    bio: 'Focusing on high-performance compute and ML pipelines. Looking to pair on Rust backend projects.',
    availability: 'In 20 mins',
    matchScore: 94,
    avatar: 'A',
    color: '#10b981'
  },
  {
    id: 3,
    name: 'Marcus Thorne',
    title: 'Full Stack Engineer',
    location: 'London, UK',
    experience: '5 yrs',
    languages: ['JavaScript', 'Java', 'Docker'],
    skills: { quality: 88, performance: 82, security: 95 },
    bio: 'Cybersecurity enthusiast. I love refactoring code for better security compliance.',
    availability: '1h ago',
    matchScore: 89,
    avatar: 'M',
    color: '#f59e0b'
  }
];

const PairMatch = () => {
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState(MOCK_PARTNERS);
  const [selected, setSelected] = useState(null);

  const startSearch = () => {
    setSearching(true);
    setTimeout(() => {
      setSearching(false);
      toast.success('Found 12 compatible development partners!', {
        icon: '🔍',
        style: { borderRadius: '15px', background: '#333', color: '#fff' }
      });
    }, 2500);
  };

  const handleRequest = (name) => {
    toast.success(`Pair request sent to ${name}!`, {
      icon: '🤝',
      style: { borderRadius: '15px', background: '#333', color: '#fff' }
    });
  };

  return (
    <div className="space-y-6">
      {/* Search Hero */}
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 p-8 opacity-20 rotate-12">
            <Users size={180} />
         </div>
         <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur mb-4 border border-white/10 text-xs font-black uppercase tracking-widest">
               <Sparkles size={12} className="text-yellow-400" />
               AI-Powered Matchmaking
            </div>
            <h2 className="text-4xl font-black mb-4">Find your perfect Pair Partner</h2>
            <p className="text-indigo-100/80 font-medium mb-8 leading-relaxed">
              Based on your coding style, DevScore, and timezone, we've found mentors and peers ready to build together.
            </p>
            <div className="flex gap-4">
               <button 
                 onClick={startSearch}
                 disabled={searching}
                 className="bg-white text-indigo-700 px-8 py-4 rounded-2xl font-black text-base shadow-xl shadow-indigo-900/30 hover:-translate-y-1 transition-all flex items-center gap-3 disabled:opacity-70"
               >
                  {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                  {searching ? 'Analyzing Skills...' : 'Find Matches'}
               </button>
               <button className="bg-white/10 backdrop-blur border border-white/20 text-white px-8 py-4 rounded-2xl font-black text-base hover:bg-white/20 transition-all">
                  Set Preferences
               </button>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
         {results.map((p, i) => (
           <motion.div 
             key={p.id}
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: i * 0.1 }}
             className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col shadow-sm hover:shadow-xl hover:border-indigo-200 dark:hover:border-indigo-900 transition-all group"
           >
              <div className="flex items-start justify-between mb-4">
                 <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-lg" style={{ backgroundColor: p.color }}>
                       {p.avatar}
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
                          {p.name}
                          <ShieldCheck size={16} className="text-indigo-500" />
                        </h4>
                        <div className="text-xs text-slate-500 font-medium flex items-center gap-1">
                          <MapPin size={10} /> {p.location}
                        </div>
                    </div>
                 </div>
                 <div className="text-right">
                    <div className="text-xl font-black text-indigo-600 dark:text-indigo-400">{p.matchScore}%</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Match</div>
                 </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 mb-4">
                 <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Skill Breakdown</div>
                 <div className="space-y-2">
                    {Object.entries(p.skills).map(([key, val]) => (
                      <div key={key} className="flex items-center gap-3">
                         <span className="text-[10px] font-bold text-slate-500 w-16 capitalize">{key}</span>
                         <div className="flex-1 h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${val}%` }} />
                         </div>
                         <span className="text-[10px] font-black text-slate-700 dark:text-slate-300">{val}</span>
                      </div>
                    ))}
                 </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-6 line-clamp-3">
                 "{p.bio}"
              </p>

              <div className="flex flex-wrap gap-1.5 mb-6">
                 {p.languages.map(l => (
                    <span key={l} className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 px-2.5 py-1 rounded-lg border border-indigo-100 dark:border-indigo-800">
                      {l}
                    </span>
                 ))}
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 dark:border-slate-700 pt-5">
                 <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${p.availability === 'Available Now' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{p.availability}</span>
                 </div>
                 <button 
                  onClick={() => handleRequest(p.name)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-black text-xs transition-all shadow-lg shadow-indigo-500/10 flex items-center gap-2"
                 >
                    <UserPlus size={14} />
                    Pair Up
                 </button>
              </div>
           </motion.div>
         ))}
      </div>
    </div>
  );
};

export default PairMatch;
