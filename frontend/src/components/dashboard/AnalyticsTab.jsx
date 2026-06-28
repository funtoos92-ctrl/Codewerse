import React, { useState, useMemo, lazy, Suspense } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, BarChart, Bar, Cell, PieChart, Pie, Legend,
} from 'recharts';
import {
  BarChart2, TrendingUp, Zap, Brain, Target, Star, Flame,
  CalendarDays, Code2, Award, RefreshCw, Loader2, Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import toast from 'react-hot-toast';
const DevCity3D = lazy(() => import('../three/DevCity3D'));

/* ── Helpers ─────────────────────────────────────────────────── */
const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const RADAR_COLORS = {
  codeQuality: '#6366f1',
  security: '#10b981',
  performance: '#f59e0b',
  readability: '#ec4899',
};

const LANG_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#ef4444'];

/* ── Activity Heatmap (GitHub-style) ──────────────────────────── */
const ActivityHeatmap = ({ submissions }) => {
  const weeks = useMemo(() => {
    const map = {};
    (submissions || []).forEach(s => {
      const d = new Date(s.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      map[key] = (map[key] || 0) + 1;
    });

    // Build last 16 weeks (112 days)
    const today = new Date();
    const days = [];
    for (let i = 111; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({ date: d, key, count: map[key] || 0 });
    }

    // Group into weeks
    const result = [];
    for (let i = 0; i < days.length; i += 7) {
      result.push(days.slice(i, i + 7));
    }
    return result;
  }, [submissions]);

  const getColor = (count) => {
    if (count === 0) return 'bg-slate-100 dark:bg-slate-700/50';
    if (count === 1) return 'bg-indigo-200 dark:bg-indigo-900/60';
    if (count === 2) return 'bg-indigo-400 dark:bg-indigo-700';
    return 'bg-indigo-600 dark:bg-indigo-500';
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days7 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div>
      <div className="flex gap-1 overflow-x-auto pb-2">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1 flex-shrink-0">
          {days7.map((d, i) => (
            <div key={d} className={`h-3 w-7 text-[9px] text-slate-400 flex items-center ${i % 2 === 0 ? 'opacity-0' : ''}`}>{d}</div>
          ))}
        </div>
        {/* Grid */}
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1 flex-shrink-0">
            {week.map((day, di) => (
              <div
                key={di}
                title={`${day.date.toDateString()}: ${day.count} submission${day.count !== 1 ? 's' : ''}`}
                className={`w-3 h-3 rounded-sm ${getColor(day.count)} transition-colors cursor-pointer hover:ring-1 hover:ring-indigo-400`}
              />
            ))}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400">
        <span>Less</span>
        {['bg-slate-100 dark:bg-slate-700/50', 'bg-indigo-200 dark:bg-indigo-900/60', 'bg-indigo-400 dark:bg-indigo-700', 'bg-indigo-600 dark:bg-indigo-500'].map((c, i) => (
          <div key={i} className={`w-3 h-3 rounded-sm ${c}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
};

/* ── Stat Mini Card ───────────────────────────────────────────── */
const MiniStat = ({ label, value, icon: Icon, color, bg, trend }) => (
  <div className={`${bg} rounded-2xl p-4 flex items-start justify-between`}>
    <div>
      <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-black ${color}`}>{value}</p>
      {trend !== undefined && (
        <p className={`text-[11px] font-bold mt-1 ${trend >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)} vs last period
        </p>
      )}
    </div>
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bg} border border-white/20 shadow-sm`}>
      <Icon size={18} className={color} />
    </div>
  </div>
);

/* ── AI Insight Panel ─────────────────────────────────────────── */
const AIInsightPanel = ({ data }) => {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await api.post('/submissions/analytics-insight', {
        skillAverages: data?.skillAverages,
        overallStats: data?.overallStats,
        weakestSkill: data?.weakestSkill,
      });
      setInsight(res.data?.insight || generateFallback());
    } catch {
      setInsight(generateFallback());
    } finally {
      setLoading(false);
      setGenerated(true);
    }
  };

  const generateFallback = () => {
    const avg = data?.overallStats?.averageScore || 0;
    const weak = data?.weakestSkill?.name || 'performance';
    const trend = data?.overallStats?.improvementTrend || 0;
    if (avg >= 80) return `Excellent performance! You're consistently scoring above 80 — that puts you in the top developer tier. Your ${weak} score has room to grow; targeting that area could push you into elite territory. Keep the ${trend >= 0 ? 'positive' : 'consistent'} momentum going!`;
    if (avg >= 65) return `You're in solid intermediate territory with a ${avg} average score. Your ${weak} scores are dragging the average — consider reviewing best practices there. ${trend > 0 ? `The +${trend} improvement trend is exciting — you're on the right path!` : 'Focus on consistency across all skill dimensions.'}`;
    return `Your average score of ${avg} tells me you're early in the journey — and that's exciting! The biggest lever right now is ${weak}. Tackle 2-3 focused submissions targeting that skill this week. Small, consistent improvements compound quickly over time. You've got this! 💪`;
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-black text-indigo-800 dark:text-indigo-300 flex items-center gap-2 text-sm">
          <Sparkles size={16} className="text-indigo-500" /> AI Growth Analysis
        </h3>
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all disabled:opacity-60"
        >
          {loading ? <Loader2 size={12} className="animate-spin" /> : generated ? <RefreshCw size={12} /> : <Brain size={12} />}
          {loading ? 'Analyzing...' : generated ? 'Refresh' : 'Generate Insight'}
        </button>
      </div>
      {insight ? (
        <p className="text-sm text-indigo-900 dark:text-indigo-200 leading-relaxed">{insight}</p>
      ) : (
        <p className="text-sm text-indigo-400 italic">Click "Generate Insight" to get a personalized AI analysis of your coding performance.</p>
      )}
    </div>
  );
};

/* ── Main AnalyticsTab ────────────────────────────────────────── */
const AnalyticsTab = ({ data }) => {
  const [radarFull, setRadarFull] = useState(false);

  const { overallStats, skillAverages, allSubmissions, skillTrends, recentSubmissions } = data || {};

  // Radar data
  const radarData = useMemo(() => {
    if (!skillAverages) return [];
    return [
      { skill: 'Code Quality', value: skillAverages.codeQuality || 0, fullMark: 100 },
      { skill: 'Security', value: skillAverages.security || 0, fullMark: 100 },
      { skill: 'Performance', value: skillAverages.performance || 0, fullMark: 100 },
      { skill: 'Readability', value: skillAverages.readability || 0, fullMark: 100 },
    ];
  }, [skillAverages]);

  // Language distribution
  const langData = useMemo(() => {
    const counts = {};
    (allSubmissions || []).forEach(s => {
      counts[s.language] = (counts[s.language] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [allSubmissions]);

  // Score trend area chart
  const areaData = useMemo(() => {
    return (skillTrends || recentSubmissions || []).slice(-15).map(s => ({
      date: fmtDate(s.date),
      score: s.score,
      quality: s.codeQuality || s.quality || 0,
      security: s.security || 0,
    }));
  }, [skillTrends, recentSubmissions]);

  // Skill-by-skill bars
  const skillBars = useMemo(() => {
    return (skillTrends || []).slice(-8).map((s, i) => ({
      name: `#${(skillTrends?.length || 8) - 7 + i}`,
      codeQuality: s.codeQuality || 0,
      security: s.security || 0,
      performance: s.performance || 0,
      readability: s.readability || 0,
    }));
  }, [skillTrends]);

  if (!overallStats) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
        <BarChart2 size={48} className="text-slate-300 dark:text-slate-600" />
        <p className="font-bold text-slate-500 dark:text-slate-400">Submit some code first to unlock analytics</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
          <BarChart2 className="text-white" size={18} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white">Advanced Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Deep-dive into your coding performance patterns</p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat label="Average Score" value={overallStats.averageScore} icon={Award} color="text-indigo-600 dark:text-indigo-400" bg="bg-indigo-50 dark:bg-indigo-900/30" trend={overallStats.improvementTrend} />
        <MiniStat label="Best Score" value={Math.max(...(allSubmissions?.map(s => s.score) || [overallStats.latestScore]))} icon={Star} color="text-yellow-600 dark:text-yellow-400" bg="bg-yellow-50 dark:bg-yellow-900/30" />
        <MiniStat label="Submissions" value={overallStats.totalSubmissions} icon={Code2} color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-50 dark:bg-emerald-900/30" />
        <MiniStat label="Streak" value={`${data?.streakData?.currentStreak ?? 7}d`} icon={Flame} color="text-rose-600 dark:text-rose-400" bg="bg-rose-50 dark:bg-rose-900/30" />
      </div>

      {/* AI Insight */}
      <AIInsightPanel data={data} />

      {/* Radar + Activity Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-slate-800 dark:text-white text-sm flex items-center gap-2">
              <Target size={15} className="text-indigo-500" /> Skill Radar
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average across all submissions</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid stroke="#e2e8f0" className="dark:stroke-slate-600" />
              <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 700 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94a3b8' }} />
              <Radar
                name="Skills"
                dataKey="value"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Tooltip formatter={(v) => [`${v}/100`]} contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
          {/* Skill bars below radar */}
          <div className="space-y-2 mt-2">
            {radarData.map(({ skill, value }) => (
              <div key={skill} className="flex items-center gap-3">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 w-24 shrink-0">{skill}</span>
                <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full bg-indigo-500"
                  />
                </div>
                <span className="text-[11px] font-black text-slate-700 dark:text-slate-300 w-6 text-right">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Heatmap */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-slate-800 dark:text-white text-sm flex items-center gap-2">
              <CalendarDays size={15} className="text-emerald-500" /> Submission Activity
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last 16 weeks</span>
          </div>
          <ActivityHeatmap submissions={allSubmissions || recentSubmissions || []} />

          {/* Month markers */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="font-bold text-slate-700 dark:text-white text-lg">{overallStats.totalSubmissions}</span>
                <span className="ml-1.5 text-xs">total submissions</span>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {overallStats.improvementTrend >= 0 ? '+' : ''}{overallStats.improvementTrend} pts
                </span>
                <span className="ml-1 text-xs">improvement trend</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Score Trend Area Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
        <h3 className="font-black text-slate-800 dark:text-white text-sm flex items-center gap-2 mb-4">
          <TrendingUp size={15} className="text-indigo-500" /> Score Trend Over Time
        </h3>
        {areaData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={areaData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="qualityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700/50" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: 10, color: '#fff', fontSize: 12 }}
                formatter={(v, n) => [`${v}/100`, n === 'score' ? 'DevScore' : 'Quality']}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ r: 3, fill: '#6366f1' }} name="DevScore" />
              <Area type="monotone" dataKey="quality" stroke="#10b981" strokeWidth={1.5} fill="url(#qualityGrad)" dot={false} strokeDasharray="4 4" name="Quality" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No trend data — submit more code to unlock</div>
        )}
      </div>

      {/* Skill Breakdown Stacked + Language Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stacked Skill Bar */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <h3 className="font-black text-slate-800 dark:text-white text-sm flex items-center gap-2 mb-4">
            <BarChart2 size={15} className="text-purple-500" /> Skill Evolution (Last 8)
          </h3>
          {skillBars.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={skillBars} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700/50" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: 10, color: '#fff', fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="codeQuality" stackId="a" fill="#6366f1" name="Quality" radius={[0, 0, 0, 0]} />
                <Bar dataKey="security" stackId="a" fill="#10b981" name="Security" />
                <Bar dataKey="performance" stackId="a" fill="#f59e0b" name="Perf" />
                <Bar dataKey="readability" stackId="a" fill="#ec4899" name="Readability" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-400 text-sm">Need more submissions</div>
          )}
        </div>

        {/* Language Distribution Pie */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <h3 className="font-black text-slate-800 dark:text-white text-sm flex items-center gap-2 mb-4">
            <Code2 size={15} className="text-cyan-500" /> Language Distribution
          </h3>
          {langData.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="55%" height={180}>
                <PieChart>
                  <Pie
                    data={langData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {langData.map((_, i) => <Cell key={i} fill={LANG_COLORS[i % LANG_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: 8, color: '#fff', fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {langData.map((l, i) => (
                  <div key={l.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: LANG_COLORS[i % LANG_COLORS.length] }} />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 capitalize flex-1">{l.name}</span>
                    <span className="text-xs font-black text-slate-500 dark:text-slate-400">{l.value}x</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No language data yet</div>
          )}
        </div>
      </div>

      {/* 3D Developer City */}
      <Suspense fallback={<div className="h-48 flex items-center justify-center text-slate-500 text-sm">Loading 3D City...</div>}>
        <DevCity3D />
      </Suspense>
    </div>
  );
};

export default AnalyticsTab;
