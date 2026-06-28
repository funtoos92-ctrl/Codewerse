import React, { useState } from 'react';
import { Sparkles, Check, Clock, X, TrendingUp, RefreshCw, ChevronRight, Target, BookOpen, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PROBLEMS = [
  { id: 1, title: 'Maximum Subarray', topic: 'Dynamic Programming', difficulty: 'Medium', time: '20 min', tag: 'Reinforce Weakness', tagColor: 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200', reason: 'You scored 42% on DP problems last week. This is a classic DP warm-up.', url: '#', acceptance: '49%', companies: ['Amazon', 'Microsoft'] },
  { id: 2, title: 'Valid Parentheses', topic: 'Stacks', difficulty: 'Easy', time: '10 min', tag: 'Build on Strength', tagColor: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200', reason: 'You mastered Arrays. Stacks are the natural next step — you\'re ready.', url: '#', acceptance: '40%', companies: ['Google', 'Facebook'] },
  { id: 3, title: 'LRU Cache', topic: 'Design', difficulty: 'Medium', time: '30 min', tag: 'Stretch Goal', tagColor: 'text-violet-600 bg-violet-50 dark:bg-violet-900/20 border-violet-200', reason: 'Based on your current level, this will push you. It combines hashmaps + linked lists.', url: '#', acceptance: '41%', companies: ['Amazon', 'Apple', 'Netflix'] },
  { id: 4, title: 'Binary Tree Level Order', topic: 'Trees', difficulty: 'Medium', time: '20 min', tag: 'Reinforce Weakness', tagColor: 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200', reason: 'You\'ve solved only 2 tree problems. BFS on trees is a high-frequency interview pattern.', url: '#', acceptance: '64%', companies: ['Microsoft', 'Bloomberg'] },
  { id: 5, title: 'Merge Intervals', topic: 'Sorting', difficulty: 'Medium', time: '25 min', tag: 'Build on Strength', tagColor: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200', reason: 'You\'re strong at sorting. Interval problems are the next level in that track.', url: '#', acceptance: '46%', companies: ['Google', 'Twitter'] },
  { id: 6, title: 'Word Break', topic: 'Dynamic Programming', difficulty: 'Medium', time: '30 min', tag: 'Stretch Goal', tagColor: 'text-violet-600 bg-violet-50 dark:bg-violet-900/20 border-violet-200', reason: 'Classic DP + string problem. Appears frequently in FAANG interviews.', url: '#', acceptance: '44%', companies: ['Amazon', 'Google'] },
];

const HISTORY = [
  { title: 'Two Sum', accepted: true, time: '12 min', date: 'Today' },
  { title: 'Climbing Stairs', accepted: true, time: '18 min', date: 'Yesterday' },
  { title: 'Coin Change', accepted: false, time: '35 min', date: '2 days ago' },
  { title: 'Reverse Linked List', accepted: true, time: '10 min', date: '3 days ago' },
];

const SmartRecommender = () => {
  const [problems, setProblems] = useState(PROBLEMS);
  const [dismissed, setDismissed] = useState([]);
  const [accepted, setAccepted] = useState([]);
  const [filter, setFilter] = useState('All');

  const handleAccept = (id) => { setAccepted(a => [...a, id]); };
  const handleDismiss = (id) => {
    setDismissed(d => [...d, id]);
    setProblems(p => p.filter(pr => pr.id !== id));
  };
  const handleSave = (id) => { /* save for later */ };

  const filterOpts = ['All', 'Reinforce Weakness', 'Build on Strength', 'Stretch Goal'];
  const visible = problems.filter(p => filter === 'All' || p.tag === filter);

  const weaknessScore = 38; const strengthScore = 72; const stretchScore = 55;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Sparkles className="w-6 h-6 text-amber-500"/>Smart Problem Recommender</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">AI-curated problems based on your solve history and weak spots.</p>
        </div>
        <button onClick={() => setProblems(PROBLEMS)} className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 transition-colors">
          <RefreshCw className="w-4 h-4"/>Refresh
        </button>
      </div>

      {/* Insight Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[['Weak Areas', `${weaknessScore}%`, 'DP, Trees', 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-100', '📉'],
          ['Strong Areas', `${strengthScore}%`, 'Arrays, Sorting', 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100', '📈'],
          ['Stretch Ready', `${stretchScore}%`, 'Design, Graphs', 'text-violet-600 bg-violet-50 dark:bg-violet-900/20 border-violet-100', '🚀']].map(([l,v,sub,cls,icon])=>(
          <div key={l} className={`${cls} rounded-xl border p-4`}>
            <div className="text-2xl mb-1">{icon}</div>
            <div className={`text-xl font-black ${cls.split(' ')[0]}`}>{v}</div>
            <div className="text-xs font-bold text-gray-600 dark:text-slate-300 mt-1">{l}</div>
            <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filterOpts.map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{f}</button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Problem Cards */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {visible.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${p.tagColor}`}>{p.tag}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' : p.difficulty === 'Hard' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{p.difficulty}</span>
                      <span className="text-[10px] text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">{p.topic}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{p.title}</h3>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3"/>{p.time}</div>
                    <div className="text-xs text-gray-400 mt-1">{p.acceptance} accept</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-700 px-3 py-2 rounded-xl mb-4 italic">💡 {p.reason}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <button onClick={() => handleAccept(p.id)} className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all ${accepted.includes(p.id) ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                    {accepted.includes(p.id) ? <><Check className="w-4 h-4"/>Added</> : <><Check className="w-4 h-4"/>Solve This</>}
                  </button>
                  <button onClick={() => handleSave(p.id)} className="px-4 py-2 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors flex items-center gap-1.5">
                    <Clock className="w-4 h-4"/>Later
                  </button>
                  <button onClick={() => handleDismiss(p.id)} className="px-3 py-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                    <X className="w-4 h-4"/>
                  </button>
                  <div className="flex gap-1 ml-auto">
                    {p.companies.map(c => <span key={c} className="text-[10px] bg-gray-100 dark:bg-slate-700 text-gray-500 px-2 py-0.5 rounded-full">{c}</span>)}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {visible.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-40"/>
              <p>No problems match this filter.</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><Flame className="w-4 h-4 text-orange-500"/>Recent Activity</h4>
            <div className="space-y-3">
              {HISTORY.map((h, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${h.accepted ? 'bg-emerald-100' : 'bg-red-100'}`}>
                    {h.accepted ? <Check className="w-3 h-3 text-emerald-600"/> : <X className="w-3 h-3 text-red-500"/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-gray-700 dark:text-slate-200 truncate">{h.title}</div>
                    <div className="text-[10px] text-gray-400">{h.date} · {h.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm">Topic Coverage</h4>
            {[['Arrays', 85], ['Sorting', 72], ['Strings', 60], ['DP', 38], ['Trees', 30], ['Graphs', 15]].map(([t, v]) => (
              <div key={t} className="mb-3">
                <div className="flex justify-between text-xs mb-1"><span className="text-gray-600 dark:text-slate-300">{t}</span><span className="font-bold text-gray-700 dark:text-slate-200">{v}%</span></div>
                <div className="h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${v >= 70 ? 'bg-emerald-400' : v >= 50 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${v}%` }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default SmartRecommender;
