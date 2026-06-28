import React, { useState } from 'react';
import { BarChart2, TrendingUp, TrendingDown, Share2, Download, Calendar, Flame, Target, Award, ArrowUp, ArrowDown } from 'lucide-react';
import { motion } from 'framer-motion';

const THIS_WEEK = {
  solved: 12, solvedDelta: +3,
  streak: 14, streakDelta: +2,
  avgScore: 78, avgScoreDelta: +5,
  timeSpent: '6.2h', timeSpentDelta: +0.8,
  topTopic: 'Dynamic Programming',
  weakTopic: 'Graphs',
  bestDay: 'Thursday',
  aiInsight: 'Great week! You solved 3 more problems than last week. Your DP skills improved significantly — you went from 38% to 61% accuracy. Focus on Graphs next week; you haven\'t touched it in 12 days.',
  topicBreakdown: [
    { topic: 'Arrays', solved: 4, score: 88, prev: 80 },
    { topic: 'DP', solved: 3, score: 74, prev: 55 },
    { topic: 'Strings', solved: 2, score: 82, prev: 79 },
    { topic: 'Trees', solved: 2, score: 71, prev: 74 },
    { topic: 'Linked List', solved: 1, score: 90, prev: 88 },
  ],
  dailyActivity: [
    { day: 'Mon', solved: 2, score: 75 }, { day: 'Tue', solved: 1, score: 68 },
    { day: 'Wed', solved: 3, score: 82 }, { day: 'Thu', solved: 4, score: 85 },
    { day: 'Fri', solved: 1, score: 70 }, { day: 'Sat', solved: 0, score: 0 },
    { day: 'Sun', solved: 1, score: 77 },
  ],
};

const Delta = ({ val, suffix = '' }) => {
  if (val === 0) return <span className="text-gray-400 text-xs">—</span>;
  const pos = val > 0;
  return (
    <span className={`text-xs font-bold flex items-center gap-0.5 ${pos ? 'text-emerald-600' : 'text-red-500'}`}>
      {pos ? <ArrowUp className="w-3 h-3"/> : <ArrowDown className="w-3 h-3"/>}{Math.abs(val)}{suffix}
    </span>
  );
};

const WeeklyReport = () => {
  const [shared, setShared] = useState(false);
  const maxSolved = Math.max(...THIS_WEEK.dailyActivity.map(d => d.solved));
  const weekNum = Math.ceil(new Date().getDate() / 7);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><BarChart2 className="w-6 h-6 text-sky-500"/>Weekly Report Card</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Week {weekNum} · May 2026 · Auto-generated from your activity</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShared(true)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${shared ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-sky-600 text-white hover:bg-sky-700'}`}>
            <Share2 className="w-4 h-4"/>{shared ? 'Shared!' : 'Share Card'}
          </button>
          <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4"/>Export PDF
          </button>
        </div>
      </div>

      {/* Share Card */}
      {shared && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-sky-600 via-indigo-600 to-violet-700 rounded-2xl p-6 text-white">
          <p className="text-xs font-bold opacity-70 mb-3">CODEMENTOR · WEEKLY SUMMARY</p>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="text-3xl font-black">{THIS_WEEK.solved} problems solved</div>
              <div className="text-sky-200 mt-1">🔥 {THIS_WEEK.streak} day streak · Avg score {THIS_WEEK.avgScore}%</div>
            </div>
            <div className="text-6xl">📈</div>
          </div>
          <div className="flex gap-2 mt-4 flex-wrap">
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">#{THIS_WEEK.topTopic}</span>
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">#coding</span>
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">#100daysofcode</span>
          </div>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Problems Solved', value: THIS_WEEK.solved, delta: THIS_WEEK.solvedDelta, icon: Target, color: 'text-sky-600', bg: 'bg-sky-50 dark:bg-sky-900/20' },
          { label: 'Day Streak', value: THIS_WEEK.streak, delta: THIS_WEEK.streakDelta, icon: Flame, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
          { label: 'Avg Score', value: `${THIS_WEEK.avgScore}%`, delta: THIS_WEEK.avgScoreDelta, icon: Award, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20' },
          { label: 'Time Invested', value: THIS_WEEK.timeSpent, delta: THIS_WEEK.timeSpentDelta, icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
        ].map(({ label, value, delta, icon: Icon, color, bg }) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`${bg} rounded-2xl p-5 border border-transparent`}>
            <div className="flex items-center justify-between mb-3">
              <Icon className={`w-5 h-5 ${color}`}/>
              <Delta val={delta} suffix={label === 'Avg Score' ? '%' : label === 'Time Invested' ? 'h' : ''}/>
            </div>
            <div className={`text-2xl font-black ${color}`}>{value}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Daily Activity Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-5">Daily Activity</h3>
        <div className="flex items-end gap-3 h-32">
          {THIS_WEEK.dailyActivity.map(d => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col justify-end" style={{ height: 96 }}>
                <div className={`w-full rounded-t-lg transition-all duration-500 ${d.solved > 0 ? 'bg-sky-500' : 'bg-gray-100 dark:bg-slate-700'}`}
                  style={{ height: `${maxSolved > 0 ? (d.solved / maxSolved) * 100 : 0}%`, minHeight: d.solved > 0 ? 8 : 4 }}/>
              </div>
              <div className="text-xs text-gray-500 dark:text-slate-400 font-semibold">{d.day}</div>
              {d.solved > 0 && <div className="text-xs font-black text-sky-600">{d.solved}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Topic Breakdown */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">Topic Breakdown</h3>
        <div className="space-y-3">
          {THIS_WEEK.topicBreakdown.map(t => {
            const delta = t.score - t.prev;
            return (
              <div key={t.topic} className="flex items-center gap-3">
                <div className="w-24 text-sm font-semibold text-gray-700 dark:text-slate-300 flex-shrink-0">{t.topic}</div>
                <div className="flex-1 h-2.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-700 ${t.score >= 80 ? 'bg-emerald-500' : t.score >= 65 ? 'bg-sky-500' : 'bg-amber-400'}`} style={{ width: `${t.score}%` }}/>
                </div>
                <div className="w-10 text-right text-xs font-bold text-gray-700 dark:text-slate-200">{t.score}%</div>
                <Delta val={delta} suffix="%"/>
                <div className="w-12 text-xs text-gray-400 text-right">{t.solved} solved</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Insight */}
      <div className="bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center text-white text-sm">🤖</div>
          <h3 className="font-bold text-indigo-900 dark:text-indigo-200">AI Coach Insight</h3>
        </div>
        <p className="text-sm text-indigo-800 dark:text-indigo-300 leading-relaxed">{THIS_WEEK.aiInsight}</p>
        <div className="mt-4 flex gap-4">
          <div className="text-center">
            <div className="text-xs text-indigo-500 mb-1">🏆 Best Topic</div>
            <div className="text-xs font-bold text-indigo-800 dark:text-indigo-200">{THIS_WEEK.topTopic}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-indigo-500 mb-1">📚 Focus Next</div>
            <div className="text-xs font-bold text-indigo-800 dark:text-indigo-200">{THIS_WEEK.weakTopic}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-indigo-500 mb-1">📅 Best Day</div>
            <div className="text-xs font-bold text-indigo-800 dark:text-indigo-200">{THIS_WEEK.bestDay}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default WeeklyReport;
