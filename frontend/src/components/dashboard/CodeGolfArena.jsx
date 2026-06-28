import React, { useState } from 'react';
import { Zap, Trophy, Users, TrendingDown, Star, ChevronRight, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

const CHALLENGES = [
  {
    id: 1, title: 'Two Sum', difficulty: 'Easy',
    description: 'Find two numbers that add up to target. Return their indices.',
    reference: `function twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map[comp] !== undefined) return [map[comp], i];\n    map[nums[i]] = i;\n  }\n}`,
    refLines: 7, refComplexity: 'O(n)', refSpace: 'O(n)',
    placeholder: '// Write the most optimized solution possible...\nfunction twoSum(nums, target) {\n  \n}',
    leaderboard: [
      { rank: 1, name: 'alex_codes', lines: 4, complexity: 'O(n)', lang: 'JS', score: 98 },
      { rank: 2, name: 'priya_dev', lines: 5, complexity: 'O(n)', lang: 'JS', score: 94 },
      { rank: 3, name: 'tanmay_s', lines: 7, complexity: 'O(n)', lang: 'JS', score: 88 },
    ]
  },
  {
    id: 2, title: 'Fibonacci', difficulty: 'Easy',
    description: 'Return the nth Fibonacci number. Optimize for speed.',
    reference: `function fib(n) {\n  let a = 0, b = 1;\n  for (let i = 0; i < n; i++) [a, b] = [b, a + b];\n  return a;\n}`,
    refLines: 4, refComplexity: 'O(n)', refSpace: 'O(1)',
    placeholder: '// Can you beat the reference solution?\nfunction fib(n) {\n  \n}',
    leaderboard: [
      { rank: 1, name: 'neo_algo', lines: 2, complexity: 'O(n)', lang: 'JS', score: 100 },
      { rank: 2, name: 'coder_x', lines: 3, complexity: 'O(n)', lang: 'JS', score: 96 },
      { rank: 3, name: 'ria_js', lines: 6, complexity: 'O(2^n)', lang: 'JS', score: 60 },
    ]
  },
  {
    id: 3, title: 'Palindrome Check', difficulty: 'Medium',
    description: 'Check if a string is a palindrome. Minimize code and maximize speed.',
    reference: `function isPalindrome(s) {\n  s = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return s === s.split('').reverse().join('');\n}`,
    refLines: 3, refComplexity: 'O(n)', refSpace: 'O(n)',
    placeholder: '// Minimize lines. Beat the reference!\nfunction isPalindrome(s) {\n  \n}',
    leaderboard: [
      { rank: 1, name: 'golf_master', lines: 1, complexity: 'O(n)', lang: 'JS', score: 100 },
      { rank: 2, name: 'clean_dev', lines: 2, complexity: 'O(n)', lang: 'JS', score: 95 },
      { rank: 3, name: 'mid_coder', lines: 5, complexity: 'O(n)', lang: 'JS', score: 80 },
    ]
  },
];

const COMPLEXITY_OPTS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2^n)', 'O(n!)'];
const COMPLEXITY_SCORE = { 'O(1)': 100, 'O(log n)': 95, 'O(n)': 85, 'O(n log n)': 75, 'O(n²)': 50, 'O(2^n)': 20, 'O(n!)': 5 };

const CodeGolfArena = () => {
  const [idx, setIdx] = useState(0);
  const [code, setCode] = useState(CHALLENGES[0].placeholder);
  const [complexity, setComplexity] = useState('O(n)');
  const [submitted, setSubmitted] = useState(false);
  const [showRef, setShowRef] = useState(false);
  const challenge = CHALLENGES[idx];

  const lineCount = code.split('\n').filter(l => l.trim()).length;
  const compScore = COMPLEXITY_SCORE[complexity] || 50;
  const lineScore = Math.max(0, 100 - (lineCount - 1) * 5);
  const totalScore = Math.round((compScore * 0.6 + lineScore * 0.4));

  const handleChallengeSwitch = (i) => {
    setIdx(i); setCode(CHALLENGES[i].placeholder); setSubmitted(false); setShowRef(false); setComplexity('O(n)');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Zap className="w-6 h-6 text-amber-500"/>Code Golf Arena</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Write the most optimized solution. Fewest lines wins.</p>
        </div>
      </div>

      <div className="flex gap-2">
        {CHALLENGES.map((c, i) => (
          <button key={c.id} onClick={() => handleChallengeSwitch(i)} className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${i === idx ? 'bg-amber-500 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-50'}`}>{c.title}</button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 dark:text-white">{challenge.title}</h3>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${challenge.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{challenge.difficulty}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-300 mb-4">{challenge.description}</p>
            <textarea value={code} onChange={e => setCode(e.target.value)} rows={10}
              className="w-full bg-gray-900 text-green-300 font-mono text-sm p-4 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 border border-gray-700" />
            <div className="flex items-center gap-3 mt-4 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Complexity:</span>
                <select value={complexity} onChange={e => setComplexity(e.target.value)} className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-2 py-1 text-xs font-bold text-gray-700 dark:text-slate-200">
                  {COMPLEXITY_OPTS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <button onClick={() => setSubmitted(true)} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold transition-colors flex items-center gap-1.5">
                <Zap className="w-4 h-4"/>Submit Solution
              </button>
              <button onClick={() => setShowRef(s => !s)} className="px-4 py-2 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors">
                {showRef ? 'Hide' : 'View'} Reference
              </button>
            </div>
          </div>

          {showRef && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
              <h4 className="text-sm font-bold text-gray-700 dark:text-slate-300 mb-3">📚 Reference Solution ({challenge.refLines} lines, {challenge.refComplexity})</h4>
              <pre className="bg-gray-900 text-green-300 font-mono text-sm p-4 rounded-xl overflow-x-auto">{challenge.reference}</pre>
            </div>
          )}

          {submitted && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">📊 Your Score</h4>
              <div className="grid grid-cols-3 gap-4 mb-4">
                {[['Lines', lineCount, lineScore], ['Complexity', complexity, compScore], ['Total', '—', totalScore]].map(([l, v, s]) => (
                  <div key={l} className="text-center bg-gray-50 dark:bg-slate-700 rounded-xl p-3">
                    <div className="text-xs text-gray-500 dark:text-slate-400 mb-1">{l}</div>
                    <div className="text-lg font-black text-gray-900 dark:text-white">{v}</div>
                    <div className={`text-xs font-bold mt-1 ${s >= 80 ? 'text-emerald-600' : s >= 60 ? 'text-amber-600' : 'text-red-600'}`}>{s}/100</div>
                  </div>
                ))}
              </div>
              <div className="w-full h-3 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-700" style={{ width: `${totalScore}%` }}/>
              </div>
              <p className="text-xs text-gray-400 mt-2">{totalScore >= 85 ? '🏆 Outstanding optimization!' : totalScore >= 70 ? '⭐ Good work! Can you reduce lines further?' : '💡 Try reducing complexity and line count.'}</p>
            </motion.div>
          )}
        </div>

        {/* Leaderboard */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-500"/>Community Top 3</h3>
          <div className="space-y-3">
            {challenge.leaderboard.map(entry => (
              <div key={entry.rank} className={`flex items-center gap-3 p-3 rounded-xl ${entry.rank === 1 ? 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800' : 'bg-gray-50 dark:bg-slate-700'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${entry.rank === 1 ? 'bg-amber-500 text-white' : entry.rank === 2 ? 'bg-gray-400 text-white' : 'bg-orange-800 text-white'}`}>#{entry.rank}</div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-gray-900 dark:text-white">{entry.name}</div>
                  <div className="text-xs text-gray-400">{entry.lines} lines · {entry.complexity}</div>
                </div>
                <div className={`text-sm font-black ${entry.score >= 90 ? 'text-emerald-600' : 'text-amber-600'}`}>{entry.score}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800">
            <div className="text-xs font-bold text-indigo-700 dark:text-indigo-400 mb-1">📏 Your Stats</div>
            <div className="text-xs text-gray-600 dark:text-slate-300">Lines: <span className="font-bold">{lineCount}</span> · Score: <span className="font-bold">{totalScore}/100</span></div>
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Scoring</p>
            <div className="text-xs text-gray-500 dark:text-slate-400 space-y-1">
              <div>• 60% weight → Time Complexity</div>
              <div>• 40% weight → Line Count</div>
              <div>• Bonus for beating reference</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CodeGolfArena;
