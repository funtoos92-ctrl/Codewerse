import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { Award, TrendingUp, FileText, Zap, AlertTriangle, Code2, MessageSquare, UploadCloud, Clock } from 'lucide-react';
import StatCard from './StatCard';
import ScoreBadge from './ScoreBadge';
import BadgeShowcase from '../gamification/BadgeShowcase';

/* ── helpers ──────────────────────────────────────────────── */
const skillBarData = (skillAverages) =>
  Object.entries(skillAverages || {}).map(([key, val]) => ({
    name: key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()),
    score: val,
    fill: val >= 80 ? '#22c55e' : val >= 60 ? '#eab308' : '#ef4444',
  }));

const CustomBar = (props) => {
  const { x, y, width, height, fill } = props;
  return <rect x={x} y={y} width={width} height={height} fill={fill} rx={6} />;
};

const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/* ── Empty State ──────────────────────────────────────────── */
const EmptyState = ({ onSubmit }) => (
  <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
    <div className="w-20 h-20 bg-primary-50 rounded-2xl flex items-center justify-center">
      <Code2 className="w-10 h-10 text-primary-500" />
    </div>
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">No submissions yet</h2>
      <p className="text-gray-500 max-w-sm">Submit your first piece of code to unlock your personalized analytics dashboard.</p>
    </div>
    <ul className="text-left bg-primary-50 border border-primary-100 rounded-xl p-5 max-w-sm w-full space-y-2 text-sm text-primary-800">
      <li>✅ Paste or write code in the editor</li>
      <li>✅ Select your programming language</li>
      <li>✅ Hit <strong>Evaluate</strong> to get your DevScore</li>
      <li>✅ Track improvements over time right here</li>
    </ul>
    <button onClick={onSubmit} className="btn-primary px-6 py-2.5 text-base">
      Submit Your First Code →
    </button>
  </div>
);

/* ── OverviewTab ──────────────────────────────────────────── */
const OverviewTab = ({ data, onNavigateToEditor, onNavigateToHistory, onNavigateToTab }) => {
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => { setAnimKey(k => k + 1); }, [data]);

  if (!data?.overallStats) return <EmptyState onSubmit={onNavigateToEditor} />;

  const { overallStats, skillAverages, weakestSkill, recentSubmissions, skillTrends } = data;
  const barData = skillBarData(skillAverages);

  /* trend line: average of last 5 scores */
  const lineData = (recentSubmissions || []).slice().reverse().map((s, i, arr) => {
    const window = arr.slice(0, i + 1);
    return {
      date:  s.date,
      score: s.score,
      trend: Math.round(window.reduce((a, x) => a + x.score, 0) / window.length),
    };
  });

  const scoreColor = (s) =>
    s >= 80 ? 'text-green-600' : s >= 60 ? 'text-yellow-500' : 'text-red-500';

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Latest Score"
          value={<span className={scoreColor(overallStats.latestScore)}>{overallStats.latestScore}</span>}
          subtitle="/100 DevScore"
          icon={Award}
          iconColor="text-primary-600"
          iconBg="bg-primary-50"
          trend={overallStats.improvementTrend}
        />
        <StatCard
          label="Average Score"
          value={overallStats.averageScore}
          subtitle="Across all submissions"
          icon={TrendingUp}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          label="Total Submissions"
          value={overallStats.totalSubmissions}
          subtitle="Code reviews completed"
          icon={FileText}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
        <StatCard
          label="Improvement"
          value={`${overallStats.improvementTrend > 0 ? '+' : ''}${overallStats.improvementTrend}`}
          subtitle="vs previous submission"
          icon={Zap}
          iconColor={overallStats.improvementTrend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}
          iconBg={overallStats.improvementTrend >= 0 ? 'bg-green-50 dark:bg-green-900/40' : 'bg-red-50 dark:bg-red-900/40'}
        />
      </div>

      {/* ── Advanced Activity KPI Cards (New Feature 1) ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
         <div 
           onClick={() => onNavigateToTab?.('solutions')}
           className="bg-indigo-600 dark:bg-indigo-600 rounded-xl border border-indigo-500 shadow-lg p-5 flex items-center justify-between cursor-pointer hover:scale-[1.02] transition-all group text-white"
         >
            <div>
               <p className="text-sm font-bold text-indigo-100 uppercase tracking-wider">Community Posts</p>
               <p className="text-3xl font-black text-white mt-1">
                 {overallStats.totalPosts || 0}
               </p>
               <p className="text-xs text-indigo-100 font-bold mt-1 opacity-80 group-hover:opacity-100 group-hover:translate-x-1 transition-all">Manage your work →</p>
            </div>
            <div className="bg-white/20 p-3 rounded-lg"><MessageSquare className="w-5 h-5 text-white" /></div>
         </div>
         
         <div 
           onClick={() => onNavigateToTab?.('history')}
           className="bg-blue-600 dark:bg-blue-600 rounded-xl border border-blue-500 shadow-lg p-5 flex items-center justify-between cursor-pointer hover:scale-[1.02] transition-all group text-white"
         >
            <div>
               <p className="text-sm font-bold text-blue-100 uppercase tracking-wider">Submissions</p>
               <p className="text-3xl font-black text-white mt-1">{overallStats.totalSubmissions}</p>
               <p className="text-xs text-blue-100 font-bold mt-1 opacity-80 group-hover:opacity-100 group-hover:translate-x-1 transition-all">View all work →</p>
            </div>
            <div className="bg-white/20 p-3 rounded-lg"><FileText className="w-5 h-5 text-white" /></div>
         </div>

         <div 
           onClick={() => onNavigateToTab?.('media')}
           className="bg-orange-600 dark:bg-orange-600 rounded-xl border border-orange-500 shadow-lg p-5 flex items-center justify-between cursor-pointer hover:scale-[1.02] transition-all group text-white"
         >
            <div>
               <p className="text-sm font-bold text-orange-100 uppercase tracking-wider">Media Uploads</p>
               <p className="text-3xl font-black text-white mt-1">
                  {overallStats.totalPublicLinks || 0}
               </p>
               <p className="text-xs text-orange-100 font-bold mt-1 opacity-80 group-hover:opacity-100 group-hover:translate-x-1 transition-all">Manage links →</p>
            </div>
            <div className="bg-white/20 p-3 rounded-lg"><UploadCloud className="w-5 h-5 text-white" /></div>
         </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Skill Breakdown Bar Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5 lg:col-span-1">
          <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">Skill Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart key={animKey} data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`${v}/100`, 'Score']} />
              <Bar dataKey="score" shape={<CustomBar />} isAnimationActive />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Score Progress Line Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5 lg:col-span-2">
          <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">Score Progress (last 10)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart key={animKey} data={lineData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:stroke-slate-700" />
              <XAxis dataKey="date" tickFormatter={fmtDate} tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip labelFormatter={fmtDate} formatter={(v, n) => [`${v}`, n === 'score' ? 'Score' : 'Trend']} contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff', borderRadius: '8px' }} />
              <Legend />
              <ReferenceLine y={80} stroke="#22c55e" strokeDasharray="4 4" label={{ value: '80', position: 'right', fontSize: 10, fill: '#22c55e' }} />
              <ReferenceLine y={60} stroke="#eab308" strokeDasharray="4 4" label={{ value: '60', position: 'right', fontSize: 10, fill: '#eab308' }} />
              <Line type="monotone" dataKey="score" stroke="#0284c7" strokeWidth={2} dot={{ r: 4, fill: '#0284c7' }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="trend" stroke="#a78bfa" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Recent Activity Feed (New Feature 1) ── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5 mb-6">
         <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2 text-base md:text-lg"><Clock size={19} /> Recent Activity Feed</h3>
         <div className="space-y-4">
            {(recentSubmissions || []).slice(0, 3).map((act, i) => (
               <div key={i} className="flex items-start gap-4 pb-4 border-b border-gray-100 dark:border-slate-700 last:border-0 last:pb-0">
                  <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
                     <FileText className="w-5.5 h-5.5 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-base text-gray-800 dark:text-gray-200 font-medium leading-relaxed">Successfully completed a <span className="font-bold text-indigo-600 dark:text-indigo-400">{act.language}</span> code evaluation</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Score achieved: {act.score}/100 • {new Date(act.date).toLocaleString()}</p>
                  </div>
                  {onNavigateToHistory && (
                    <button
                      onClick={() => onNavigateToHistory(act.id ?? null)}
                      className="shrink-0 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline whitespace-nowrap"
                    >
                      View →
                    </button>
                  )}
               </div>
            ))}
         </div>
      </div>

      {/* ── Badge Showcase ── */}
      <div className="mb-6">
        <BadgeShowcase />
      </div>

      {/* ── Weak Skill Alert ── */}
      {weakestSkill && (
        <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4" role="alert">
          <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-yellow-800">Focus Area Detected</p>
            <p className="text-sm text-yellow-700 mt-0.5">
              Your <span className="font-bold capitalize">{weakestSkill.name.replace(/([A-Z])/g, ' $1')}</span> score is{' '}
              <span className="font-bold">{weakestSkill.score}/100</span>. Prioritise this skill in your next submissions to boost your overall DevScore.
            </p>
          </div>
        </div>
      )}

      {/* ── Recent Submissions Table ── */}
      {skillTrends && skillTrends.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-base md:text-lg">Recent Submissions</h3>
            {onNavigateToHistory && (
              <button
                onClick={() => onNavigateToHistory(null)}
                className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline"
              >
                View All in History →
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm md:text-base" aria-label="Recent submissions">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-700">
                  {['Date', 'Language', 'Score', 'Quality', 'Security', 'Performance', 'Readability', ''].map(h => (
                    <th key={h} className="text-left text-xs md:text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide pb-4 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {skillTrends.map((s, i) => (
                  <tr
                    key={i}
                    onClick={() => onNavigateToHistory && onNavigateToHistory(s.id ?? null)}
                    className={`border-b border-gray-50 dark:border-slate-700 transition-colors ${
                      onNavigateToHistory ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/50' : ''
                    }`}
                  >
                    <td className="py-4 pr-4 text-gray-600 dark:text-slate-300 font-medium whitespace-nowrap">{fmtDate(s.date)}</td>
                    <td className="py-4 pr-4">
                      <span className="bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1.5 rounded-full border border-primary-100 uppercase tracking-tighter">{s.language}</span>
                    </td>
                    <td className="py-4 pr-4"><ScoreBadge score={s.score} /></td>
                    <td className="py-4 pr-4"><ScoreBadge score={s.codeQuality} /></td>
                    <td className="py-4 pr-4"><ScoreBadge score={s.security} /></td>
                    <td className="py-4 pr-4"><ScoreBadge score={s.performance} /></td>
                    <td className="py-4 pr-4"><ScoreBadge score={s.readability} /></td>
                    <td className="py-4">
                      <span className="text-primary-600 dark:text-primary-400 text-sm font-semibold">View →</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewTab;
