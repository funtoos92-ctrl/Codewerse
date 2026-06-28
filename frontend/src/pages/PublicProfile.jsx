import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Github, Linkedin, Twitter, Trophy, Flame, Code2, Award, ArrowLeft, Share2 } from 'lucide-react';

const HEATMAP_DATA = Array.from({ length: 52 * 7 }, (_, i) => {
  const r = Math.random();
  return r < 0.35 ? 0 : r < 0.55 ? 1 : r < 0.75 ? 2 : r < 0.88 ? 3 : 4;
});

const HEAT_COLORS = ['bg-gray-100 dark:bg-slate-700', 'bg-emerald-200 dark:bg-emerald-900', 'bg-emerald-400 dark:bg-emerald-700', 'bg-emerald-600 dark:bg-emerald-500', 'bg-emerald-800 dark:bg-emerald-400'];

const BADGES = [
  { icon: '🔥', name: '30-Day Streak', desc: 'Coded 30 consecutive days' },
  { icon: '🏆', name: 'Contest Winner', desc: 'Won a team contest' },
  { icon: '⭐', name: '100 Solves', desc: 'Solved 100+ problems' },
  { icon: '🧠', name: 'DP Master', desc: 'Solved 20+ DP problems' },
  { icon: '🚀', name: 'Early Adopter', desc: 'Joined CodeMentor Beta' },
  { icon: '👥', name: 'Mentor', desc: 'Completed 5 mentor sessions' },
];

const TOP_SOLUTIONS = [
  { title: 'Two Sum', score: 98, lang: 'JavaScript', topic: 'Arrays' },
  { title: 'LRU Cache', score: 94, lang: 'TypeScript', topic: 'Design' },
  { title: 'Word Break', score: 91, lang: 'Python', topic: 'DP' },
];

const STATS = [
  { label: 'Problems Solved', value: '247', icon: Code2, color: 'text-indigo-600' },
  { label: 'Best Streak', value: '42 days', icon: Flame, color: 'text-orange-500' },
  { label: 'Contest Wins', value: '3', icon: Trophy, color: 'text-amber-500' },
  { label: 'Avg Score', value: '84%', icon: Star, color: 'text-violet-500' },
];

const PublicProfile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const displayName = username || 'dev_user';
  const fullName = displayName === 'dev_user' ? 'Alex Coder' : displayName;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-semibold transition-colors">
              <ArrowLeft className="w-4 h-4"/>Dashboard
            </button>
          </div>
          <div className="flex items-start gap-6 flex-wrap">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-white/20 to-white/5 flex items-center justify-center text-4xl font-black border-2 border-white/30">
              {fullName[0]}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-black">{fullName}</h1>
              <p className="text-indigo-200 mt-1">@{displayName}</p>
              <div className="flex items-center gap-3 mt-3 flex-wrap">
                <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold">Advanced</span>
                <span className="text-xs text-indigo-200">Joined Feb 2024</span>
                <span className="text-xs text-indigo-200">Mumbai, India</span>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <a href="#" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"><Github className="w-4 h-4"/></a>
                <a href="#" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"><Linkedin className="w-4 h-4"/></a>
                <a href="#" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"><Twitter className="w-4 h-4"/></a>
                <button className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-bold transition-colors">
                  <Share2 className="w-4 h-4"/>Share Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {STATS.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 text-center">
              <Icon className={`w-6 h-6 mx-auto mb-2 ${color}`}/>
              <div className="text-2xl font-black text-gray-900 dark:text-white">{value}</div>
              <div className="text-xs text-gray-400 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Heatmap */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Activity Heatmap</h2>
          <div className="overflow-x-auto">
            <div className="inline-flex gap-0.5 min-w-max">
              {Array.from({ length: 52 }, (_, week) => (
                <div key={week} className="flex flex-col gap-0.5">
                  {Array.from({ length: 7 }, (_, day) => {
                    const idx = week * 7 + day;
                    return <div key={day} className={`w-3 h-3 rounded-sm ${HEAT_COLORS[HEATMAP_DATA[idx] ?? 0]} transition-colors`} title={`${HEATMAP_DATA[idx]} contributions`}/>;
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
            <span>Less</span>
            {HEAT_COLORS.map((c, i) => <div key={i} className={`w-3 h-3 rounded-sm ${c}`}/>)}
            <span>More</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Badges */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><Award className="w-5 h-5 text-amber-500"/>Achievements</h2>
            <div className="grid grid-cols-3 gap-3">
              {BADGES.map(b => (
                <div key={b.name} className="text-center group cursor-default" title={b.desc}>
                  <div className="text-3xl mb-1 group-hover:scale-110 transition-transform inline-block">{b.icon}</div>
                  <div className="text-[10px] font-bold text-gray-600 dark:text-slate-300 leading-tight">{b.name}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Solutions */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><Star className="w-5 h-5 text-indigo-500"/>Top Solutions</h2>
            <div className="space-y-3">
              {TOP_SOLUTIONS.map((s, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-200 text-gray-600' : 'bg-orange-100 text-orange-700'}`}>#{i+1}</div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-gray-900 dark:text-white">{s.title}</div>
                    <div className="text-xs text-gray-400">{s.topic} · {s.lang}</div>
                  </div>
                  <div className={`text-sm font-black ${s.score >= 95 ? 'text-emerald-600' : 'text-indigo-600'}`}>{s.score}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Topic Mastery */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Topic Mastery</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[['Arrays', 88, 42], ['Dynamic Programming', 72, 18], ['Trees', 65, 22], ['Strings', 81, 35], ['Graphs', 45, 9], ['System Design', 78, 12]].map(([t, pct, cnt]) => (
              <div key={t}>
                <div className="flex justify-between text-xs mb-1"><span className="text-gray-600 dark:text-slate-300 font-semibold">{t}</span><span className="text-gray-400">{cnt} solved · {pct}%</span></div>
                <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-indigo-500' : 'bg-amber-500'}`} style={{ width: `${pct}%` }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default PublicProfile;
