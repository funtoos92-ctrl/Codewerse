// ─────────────────────────────────────────────────────────────
//  mockData.js  –  Phase 2 Analytics Dashboard sample data
// ─────────────────────────────────────────────────────────────

const languages = ['JavaScript', 'Python', 'TypeScript', 'Java', 'Go'];

/** Generate deterministic submissions going back 'count' entries */
function buildSubmissions(count = 20) {
  const now = Date.now();
  const dayMs = 86_400_000;
  return Array.from({ length: count }, (_, i) => {
    const idx = count - i;
    const score = Math.min(100, 50 + Math.round(idx * 1.8 + Math.sin(i) * 8));
    const q     = Math.min(100, score + Math.round(Math.random() * 10 - 5));
    const s     = Math.min(100, score - Math.round(Math.random() * 15));
    const p     = Math.min(100, score + Math.round(Math.random() * 8 - 4));
    const r     = Math.min(100, score + Math.round(Math.random() * 12));
    const prev  = i === 0 ? null : Math.min(100, 50 + Math.round((idx - 1) * 1.8 + Math.sin(i - 1) * 8));
    return {
      id:          `sub-${i + 1}`,
      date:        new Date(now - (count - i) * 3 * dayMs).toISOString(),
      language:    languages[i % languages.length],
      score,
      codeQuality: q,
      security:    s,
      performance: p,
      readability: r,
      scoreDelta:  prev === null ? 0 : score - prev,
      codeBefore: `// Submission ${idx - 1}\nfunction process(data) {\n  var result = [];\n  for(var i=0;i<data.length;i++){\n    result.push(data[i]*2);\n  }\n  return result;\n}`,
      codeAfter:  `// Submission ${idx}\nconst process = (data) => {\n  if (!Array.isArray(data)) throw new TypeError('Expected array');\n  return data.map(item => item * 2);\n};`,
      feedback:   `Score ${score}/100. ${s < 70 ? 'Improve input validation and sanitization for better security. ' : ''}${p < 70 ? 'Consider caching and algorithmic improvements for performance. ' : ''}Good overall structure.`,
    };
  });
}

const submissions = buildSubmissions(20);
const latestScore  = submissions.at(-1).score;
const prevScore    = submissions.at(-2).score;
const averageScore = Math.round(submissions.reduce((a, s) => a + s.score, 0) / submissions.length);
const skillAverages = {
  codeQuality:  Math.round(submissions.reduce((a, s) => a + s.codeQuality,  0) / submissions.length),
  security:     Math.round(submissions.reduce((a, s) => a + s.security,     0) / submissions.length),
  performance:  Math.round(submissions.reduce((a, s) => a + s.performance,  0) / submissions.length),
  readability:  Math.round(submissions.reduce((a, s) => a + s.readability,  0) / submissions.length),
};
const weakestEntry = Object.entries(skillAverages).sort((a, b) => a[1] - b[1])[0];

// Heatmap: 52 weeks × 7 days
const heatmapData = Array.from({ length: 52 * 7 }, (_, i) => {
  const date = new Date(Date.now() - (52 * 7 - i) * 86_400_000).toISOString().slice(0, 10);
  const count = Math.random() > 0.78 ? Math.floor(Math.random() * 5) + 1 : 0;
  return { date, count };
});

// Weekly chart – last 12 weeks
const weeklyChart = Array.from({ length: 12 }, (_, i) => ({
  week:  `W${i + 1}`,
  score: Math.min(100, 58 + Math.round(i * 2.8 + Math.sin(i) * 6)),
}));

// Monthly chart – last 6 months
const monthlyChart = (() => {
  const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
  return months.map((m, i) => ({
    month: m,
    score: Math.min(100, 60 + Math.round(i * 4.5 + Math.sin(i) * 4)),
  }));
})();

// Radar – before vs after
const radarData = [
  { skill: 'Quality',      before: 61, after: skillAverages.codeQuality,  fullMark: 100 },
  { skill: 'Security',     before: 50, after: skillAverages.security,      fullMark: 100 },
  { skill: 'Performance',  before: 58, after: skillAverages.performance,   fullMark: 100 },
  { skill: 'Readability',  before: 63, after: skillAverages.readability,   fullMark: 100 },
  { skill: 'Best Practices', before: 55, after: 75,                        fullMark: 100 },
];

// Achievements
const achievements = [
  { id: 1, icon: '🚀', title: 'First Submission', date: submissions[0].date,  description: 'Submitted your first code for evaluation.' },
  { id: 2, icon: '🎯', title: 'First 70+',         date: submissions[4].date,  description: 'Scored over 70 for the first time.' },
  { id: 3, icon: '⭐', title: 'First 80+',          date: submissions[9].date,  description: 'Broke the 80 barrier!' },
  { id: 4, icon: '🔥', title: 'Consistent Performer', date: submissions[14].date, description: 'Maintained >75 average across 5 submissions.' },
  { id: 5, icon: '💎', title: 'Top Performer',      date: submissions.at(-1).date, description: 'Achieved a score above 90.' },
];

// Insight string
const improvementPct = Math.round(((latestScore - submissions[0].score) / submissions[0].score) * 100);
const weeks = 3;
const daysToGoal = latestScore >= 90 ? 0 : Math.round(((90 - latestScore) / 1.8) * 3);
const insightText = `You've improved ${improvementPct}% in the last ${weeks} weeks!`;
const predictiveText = latestScore >= 90
  ? `🎉 You've already reached the 90+ milestone!`
  : `At this rate, you'll reach 90+ in approximately ${daysToGoal} days.`;

// ─── Exported mock API ────────────────────────────────────────
export const mockDashboardData = {
  overallStats: { latestScore, averageScore, totalSubmissions: submissions.length, improvementTrend: latestScore - prevScore },
  skillAverages,
  weakestSkill:    { name: weakestEntry[0], score: weakestEntry[1] },
  recentSubmissions: submissions.slice(-10).reverse(),
  skillTrends:     submissions.slice(-5).reverse(),
  radarData,
  weeklyChart,
  monthlyChart,
  heatmapData,
  achievements,
  insightText,
  predictiveText,
  allSubmissions: [...submissions].reverse(),
};

export const getPhase2DashboardData = () =>
  Promise.resolve({ data: mockDashboardData });

export const getAllSubmissions = () =>
  Promise.resolve({ data: submissions.slice().reverse() });
