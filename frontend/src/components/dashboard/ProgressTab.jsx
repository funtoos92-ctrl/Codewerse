import React, { useState } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import { Lightbulb, Cpu, Trophy, Calendar } from 'lucide-react';
import Heatmap from './Heatmap';

/* ── helpers ──────────────────────────────────────────────── */
const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/* ── Achievements Timeline ──────────────────────────────────── */
const AchievementsTimeline = ({ achievements = [] }) => (
  <div className="relative pl-6 space-y-4">
    {/* Vertical line */}
    <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary-400 to-purple-400 rounded-full" />
    {achievements.map((a, i) => (
      <div key={a.id} className="relative flex gap-4 items-start group">
        {/* Dot */}
        <div className="absolute -left-4 mt-1 w-4 h-4 rounded-full bg-white border-2 border-primary-400 group-hover:scale-125 transition-transform flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
        </div>
        <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-4 shadow-sm flex-1 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{a.icon}</span>
            <span className="font-semibold text-gray-800 dark:text-gray-200">{a.title}</span>
            <span className="ml-auto text-xs text-gray-400 dark:text-slate-500">{fmtDate(a.date)}</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-slate-400">{a.description}</p>
        </div>
      </div>
    ))}
  </div>
);

/* ── ProgressTab ────────────────────────────────────────────── */
const ProgressTab = ({ data }) => {
  const [chartMode, setChartMode] = useState('weekly'); // 'weekly' | 'monthly'

  if (!data) return null;

  const { 
    radarData = [], 
    weeklyChart = [], 
    monthlyChart = [], 
    heatmapData = [], 
    achievements = [], 
    insightText = 'Keep coding!', 
    predictiveText = 'More data needed.' 
  } = data;
  const chartData = chartMode === 'weekly' ? weeklyChart : monthlyChart;
  const xKey      = chartMode === 'weekly' ? 'week' : 'month';

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ── Insights + Predictive ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border border-primary-100 dark:border-primary-800/50 rounded-xl p-5 flex items-start gap-3">
          <div className="bg-primary-100 dark:bg-primary-900/40 rounded-lg p-2 flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <p className="font-semibold text-primary-800 dark:text-primary-200 mb-1">Insight</p>
            <p className="text-sm text-primary-700 dark:text-primary-300">{insightText}</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-100 dark:border-purple-800/50 rounded-xl p-5 flex items-start gap-3">
          <div className="bg-purple-100 dark:bg-purple-900/40 rounded-lg p-2 flex-shrink-0">
            <Cpu className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <p className="font-semibold text-purple-800 dark:text-purple-200 mb-1">Predictive Analytics</p>
            <p className="text-sm text-purple-700 dark:text-purple-300">{predictiveText}</p>
          </div>
        </div>
      </div>

      {/* ── Weekly / Monthly chart ── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">Improvement Over Time</h3>
          <div className="flex gap-1 bg-gray-100 dark:bg-slate-900 rounded-lg p-0.5">
            {['weekly', 'monthly'].map(m => (
              <button
                key={m}
                onClick={() => setChartMode(m)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${chartMode === m ? 'bg-white dark:bg-slate-700 shadow text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:stroke-slate-700" />
            <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip
              labelClassName="text-slate-800"
              contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff', borderRadius: '8px' }}
              formatter={(v) => [`${v}/100`, 'Avg Score']}
            />
            <Line
              type="monotone" dataKey="score" stroke="#0284c7" strokeWidth={2.5}
              dot={{ r: 4, fill: '#0284c7' }} activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Radar Chart ── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5">
        <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">Skill Radar — Before vs After</h3>
        <div className="flex flex-col md:flex-row items-center gap-6">
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} margin={{ top: 10, right: 40, bottom: 10, left: 40 }}>
              <PolarGrid stroke="#e5e7eb" className="dark:stroke-slate-700" />
              <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: '#64748b' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
              <Radar name="Before" dataKey="before" stroke="#f97316" fill="#f97316" fillOpacity={0.2} strokeWidth={2} />
              <Radar name="After"  dataKey="after"  stroke="#0284c7" fill="#0284c7" fillOpacity={0.25} strokeWidth={2} />
              <Legend />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff', borderRadius: '8px' }}
                formatter={(v, n) => [`${v}/100`, n]}
              />
            </RadarChart>
          </ResponsiveContainer>
          {/* Legend table */}
          <div className="min-w-[200px]">
            <table className="text-sm w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-700">
                  <th className="text-left text-xs text-gray-500 dark:text-slate-400 pb-2">Skill</th>
                  <th className="text-center text-xs text-gray-500 dark:text-slate-400 pb-2">Before</th>
                  <th className="text-center text-xs text-gray-500 dark:text-slate-400 pb-2">After</th>
                  <th className="text-center text-xs text-gray-500 dark:text-slate-400 pb-2">Δ</th>
                </tr>
              </thead>
              <tbody>
                {radarData.map(r => (
                  <tr key={r.skill} className="border-b border-gray-50 dark:border-slate-700/50">
                    <td className="py-1.5 text-gray-700 dark:text-slate-300">{r.skill}</td>
                    <td className="text-center text-orange-600 dark:text-orange-400 font-medium">{r.before}</td>
                    <td className="text-center text-blue-600 dark:text-blue-400 font-medium">{r.after}</td>
                    <td className={`text-center font-semibold ${r.after - r.before >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                      {r.after - r.before >= 0 ? '+' : ''}{r.after - r.before}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Heatmap Calendar ── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-gray-500 dark:text-slate-400" />
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">Activity Heatmap</h3>
        </div>
        <Heatmap data={heatmapData} />
      </div>

      {/* ── Achievements Timeline ── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-5">
          <Trophy className="w-4 h-4 text-yellow-500" />
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">Achievements</h3>
          <span className="ml-auto text-xs bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800/50 px-2 py-0.5 rounded-full font-medium">
            {achievements.length} unlocked
          </span>
        </div>
        <AchievementsTimeline achievements={achievements} />
      </div>
    </div>
  );
};

export default ProgressTab;
