import React, { useState } from 'react';
import { BookOpen, Star, Lock, ChevronRight, CheckCircle, Code2, Trophy, Flame, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CHAPTERS = [
  {
    id: 1, title: 'The Server is Down!', unlocked: true, completed: true,
    story: 'It\'s 2 AM. You\'re the on-call engineer. Your phone buzzes — production is down. 10,000 users can\'t log in. The cause: a critical function in the auth service has a bug.',
    mission: 'Fix the broken authentication function.',
    code: `// BUG: This always returns false, even for valid credentials\nfunction validateUser(username, password) {\n  const users = { admin: 'pass123', dev: 'secret' };\n  return users[username] = password; // Bug here!\n}`,
    solution: '===',
    hint: 'Assignment (=) vs comparison (===)',
    xp: 100, difficulty: 'Easy',
  },
  {
    id: 2, title: 'The Memory Leak Mystery', unlocked: true, completed: false,
    story: 'Your app has been running for 6 hours and RAM usage is at 98%. Users are reporting slowdowns. A junior dev added a new feature yesterday. You need to identify the memory leak before the server crashes.',
    mission: 'Find and fix the event listener memory leak.',
    code: `// This component leaks memory — event listeners are never removed!\nfunction Counter() {\n  let count = 0;\n  document.addEventListener('keydown', () => count++);\n  // Missing cleanup!\n  return count;\n}`,
    solution: 'removeEventListener',
    hint: 'Always clean up event listeners when done.',
    xp: 150, difficulty: 'Medium',
  },
  {
    id: 3, title: 'The Billion-Row Query', unlocked: false, completed: false,
    story: 'The CTO calls a meeting — the analytics dashboard takes 45 seconds to load. The culprit? A single SQL query scanning 1 billion rows without an index. You have 30 minutes before the board presentation.',
    mission: 'Optimize the database query from O(n) to O(log n).',
    code: `SELECT * FROM events\nWHERE user_id = 12345\nAND created_at > '2024-01-01'\nORDER BY created_at DESC;\n-- No index! Full table scan on 1B rows`,
    solution: 'CREATE INDEX',
    hint: 'Add an index on (user_id, created_at)',
    xp: 200, difficulty: 'Medium',
  },
  {
    id: 4, title: 'The Race Condition', unlocked: false, completed: false,
    story: 'Two users simultaneously withdraw money from the same account. The account has $100. Both withdrawals succeed. The account now shows -$100. The bank is NOT happy.',
    mission: 'Fix the race condition in the withdrawal function.',
    code: `async function withdraw(accountId, amount) {\n  const balance = await getBalance(accountId);\n  if (balance >= amount) {\n    await setBalance(accountId, balance - amount);\n    return true;\n  }\n  return false; // Race condition between read and write!\n}`,
    solution: 'transaction',
    hint: 'Use database transactions or optimistic locking.',
    xp: 300, difficulty: 'Hard',
  },
  {
    id: 5, title: 'The DDoS Attack', unlocked: false, completed: false,
    story: 'Your API is receiving 100,000 requests per second from a bot network. Real users can\'t get through. You need to implement rate limiting before the servers catch fire.',
    mission: 'Implement a sliding window rate limiter.',
    code: `// Implement: max 100 requests per minute per IP\nfunction createRateLimiter(maxRequests, windowMs) {\n  const requests = {};\n  return function(ip) {\n    // TODO: implement sliding window logic\n    return true;\n  };\n}`,
    solution: 'sliding window',
    hint: 'Track timestamps of requests per IP within the window.',
    xp: 400, difficulty: 'Hard',
  },
];

const DIFF_COLORS = { Easy: 'text-emerald-600 bg-emerald-50', Medium: 'text-amber-600 bg-amber-50', Hard: 'text-red-600 bg-red-50' };

const StoryMode = () => {
  const [active, setActive] = useState(null);
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [totalXP, setTotalXP] = useState(100);

  const handleSubmit = () => {
    const isCorrect = answer.toLowerCase().includes(active.solution.toLowerCase());
    setSubmitted(true); setCorrect(isCorrect);
    if (isCorrect) setTotalXP(x => x + active.xp);
  };

  const completedCount = CHAPTERS.filter(c => c.completed).length;

  if (active) return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => { setActive(null); setAnswer(''); setSubmitted(false); }} className="px-3 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 transition-colors">← Back</button>
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">{active.title}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${DIFF_COLORS[active.difficulty]}`}>{active.difficulty}</span>
            <span className="text-xs text-gray-400">+{active.xp} XP</span>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse"/>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Incoming Alert</span>
        </div>
        <p className="text-slate-200 leading-relaxed text-sm">{active.story}</p>
        <div className="mt-4 pt-4 border-t border-slate-700">
          <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">🎯 Your Mission</p>
          <p className="text-white font-bold">{active.mission}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><Code2 className="w-4 h-4 text-indigo-500"/>Buggy Code</h3>
        <pre className="bg-gray-900 text-green-300 font-mono text-sm p-4 rounded-xl overflow-x-auto whitespace-pre-wrap">{active.code}</pre>
      </div>

      {!submitted ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">🔧 Your Solution</h3>
          <p className="text-xs text-gray-500 mb-2">Describe your fix (keyword or short answer):</p>
          <input value={answer} onChange={e => setAnswer(e.target.value)} placeholder={`Hint: ${active.hint}`}
            className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm font-mono text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4" />
          <button onClick={handleSubmit} disabled={!answer.trim()} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 disabled:opacity-40 transition-colors flex items-center gap-2">
            <CheckCircle className="w-4 h-4"/>Submit Fix
          </button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-6 border ${correct ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'}`}>
          <div className="text-3xl mb-3">{correct ? '🎉' : '💡'}</div>
          <h3 className={`text-lg font-black mb-2 ${correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
            {correct ? `Mission Complete! +${active.xp} XP` : 'Not quite — here\'s the key insight:'}
          </h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">The fix involves: <span className="font-bold">{active.solution}</span>. {active.hint}.</p>
          <button onClick={() => { setActive(null); setAnswer(''); setSubmitted(false); }} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">
            Continue Story →
          </button>
        </motion.div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Map className="w-6 h-6 text-orange-500"/>Story Mode</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Narrative-driven coding quests. Solve real-world crises chapter by chapter.</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-2 rounded-xl">
          <Trophy className="w-4 h-4 text-amber-600"/>
          <span className="text-sm font-bold text-amber-700 dark:text-amber-400">{totalXP} XP</span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-gray-700 dark:text-slate-200">Campaign Progress</span>
          <span className="text-xs text-gray-400">{completedCount}/{CHAPTERS.length} chapters</span>
        </div>
        <div className="flex items-center gap-2">
          {CHAPTERS.map((c, i) => (
            <div key={c.id} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${c.completed ? 'bg-emerald-500 text-white' : c.unlocked ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-400'}`}>
                {c.completed ? '✓' : c.id}
              </div>
              {i < CHAPTERS.length - 1 && <div className={`flex-1 h-1 rounded-full ${c.completed ? 'bg-emerald-500' : 'bg-gray-100 dark:bg-slate-700'}`}/>}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {CHAPTERS.map((ch, i) => (
          <motion.div key={ch.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className={`bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden transition-all ${ch.completed ? 'border-emerald-200 dark:border-emerald-800' : ch.unlocked ? 'border-gray-100 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg cursor-pointer' : 'border-gray-100 dark:border-slate-700 opacity-60'}`}
            onClick={() => ch.unlocked && !ch.completed && setActive(ch)}>
            <div className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black flex-shrink-0 ${ch.completed ? 'bg-emerald-100 dark:bg-emerald-900/30' : ch.unlocked ? 'bg-indigo-100 dark:bg-indigo-900/30' : 'bg-gray-100 dark:bg-slate-700'}`}>
                    {ch.completed ? '✓' : ch.unlocked ? `${ch.id}` : '🔒'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className={`font-bold ${ch.unlocked ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>Chapter {ch.id}: {ch.title}</h3>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${DIFF_COLORS[ch.difficulty]}`}>{ch.difficulty}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-1">{ch.story.slice(0, 80)}...</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-bold text-amber-600">+{ch.xp} XP</div>
                  {ch.completed ? <span className="text-xs text-emerald-600 font-bold">Completed ✓</span> : ch.unlocked ? <ChevronRight className="w-4 h-4 text-gray-300 ml-auto mt-1"/> : <Lock className="w-4 h-4 text-gray-300"/>}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
export default StoryMode;
