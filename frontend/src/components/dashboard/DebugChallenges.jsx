import React, { useState, useEffect, useRef } from 'react';
import { Bug, Lightbulb, CheckCircle, XCircle, Timer, ChevronRight, RefreshCw, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CHALLENGES = [
  {
    id: 1, title: 'Off-By-One Loop', difficulty: 'Easy', topic: 'Arrays', xp: 50,
    description: 'This function should return the sum of all elements in an array, but it\'s missing the last element.',
    bugLine: 3,
    code: `function sumArray(arr) {\n  let sum = 0;\n  for (let i = 0; i < arr.length - 1; i++) {\n    sum += arr[i];\n  }\n  return sum;\n}`,
    hints: ['Look carefully at the loop condition', 'The loop should run while i is less than arr.length', 'Change arr.length - 1 to arr.length'],
    fix: 'i < arr.length - 1',
    correction: 'i < arr.length',
    explanation: 'The loop condition `i < arr.length - 1` stops one element early. It should be `i < arr.length`.',
  },
  {
    id: 2, title: 'Null Reference Bug', difficulty: 'Easy', topic: 'Strings', xp: 50,
    description: 'This function reverses a string but crashes on null/undefined input.',
    bugLine: 2,
    code: `function reverseString(s) {\n  return s.split('').reverse().join('');\n}`,
    hints: ['What happens if s is null?', 'Add a guard clause at the start', 'Return empty string for falsy input'],
    fix: 'return s.split',
    correction: `if (!s) return '';\n  return s.split`,
    explanation: 'No null check. If `s` is null/undefined, `s.split()` throws. Add `if (!s) return \'\';` at the top.',
  },
  {
    id: 3, title: 'Async/Await Missing', difficulty: 'Medium', topic: 'Async', xp: 100,
    description: 'This function tries to fetch data but logs a Promise instead of the result.',
    bugLine: 2,
    code: `async function getData(url) {\n  const res = fetch(url);\n  const data = res.json();\n  return data;\n}`,
    hints: ['fetch() returns a Promise', 'You need to await the Promise', 'Both fetch and .json() are async'],
    fix: 'const res = fetch(url)',
    correction: 'const res = await fetch(url)',
    explanation: 'Both `fetch()` and `.json()` return Promises. You must `await` them: `const res = await fetch(url)` and `const data = await res.json()`.',
  },
  {
    id: 4, title: 'Wrong Equality Check', difficulty: 'Medium', topic: 'Logic', xp: 100,
    description: 'This function checks if two objects are equal but always returns false.',
    bugLine: 2,
    code: `function areEqual(obj1, obj2) {\n  return obj1 == obj2;\n}`,
    hints: ['Objects are compared by reference, not value', 'Use JSON.stringify for deep comparison', 'obj1 === obj2 also won\'t work for objects'],
    fix: 'return obj1 == obj2',
    correction: 'return JSON.stringify(obj1) === JSON.stringify(obj2)',
    explanation: '`==` and `===` compare object references, not their contents. Use `JSON.stringify()` for simple deep equality (note: doesn\'t handle functions, undefined, etc.).',
  },
  {
    id: 5, title: 'Infinite Loop Risk', difficulty: 'Hard', topic: 'Loops', xp: 200,
    description: 'This binary search can infinite-loop on certain inputs. Find the bug.',
    bugLine: 5,
    code: `function binarySearch(arr, target) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) / 2;\n    if (arr[mid] === target) return mid;\n    else if (arr[mid] < target) lo = mid;\n    else hi = mid;\n  }\n  return -1;\n}`,
    hints: ['What happens when lo and hi are adjacent?', 'mid needs to be an integer', 'The update should be mid+1 or mid-1'],
    fix: 'const mid = (lo + hi) / 2',
    correction: 'const mid = Math.floor((lo + hi) / 2)',
    explanation: 'Two bugs: 1) `mid` must be `Math.floor(...)` to be an integer. 2) `lo = mid` should be `lo = mid + 1` and `hi = mid` should be `hi = mid - 1`, otherwise the loop can cycle forever.',
  },
];

const DIFFICULTY_COLORS = { Easy: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400', Medium: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400', Hard: 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400' };

const DebugChallenges = () => {
  const [idx, setIdx] = useState(0);
  const [userFix, setUserFix] = useState('');
  const [hintIdx, setHintIdx] = useState(-1);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [totalXP, setTotalXP] = useState(0);
  const [solved, setSolved] = useState(new Set());
  const [timeLeft, setTimeLeft] = useState(120);
  const timerRef = useRef(null);

  const challenge = CHALLENGES[idx];

  useEffect(() => {
    setUserFix(''); setHintIdx(-1); setSubmitted(false); setCorrect(false); setTimeLeft(120);
  }, [idx]);

  useEffect(() => {
    if (submitted) return;
    timerRef.current = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timerRef.current);
  }, [idx, submitted]);

  const handleSubmit = () => {
    const isCorrect = userFix.trim().includes(challenge.correction.trim().split('\n')[0].trim().slice(0, 20));
    setSubmitted(true); setCorrect(isCorrect);
    clearInterval(timerRef.current);
    if (isCorrect && !solved.has(challenge.id)) {
      const bonus = hintIdx < 0 ? 20 : 0;
      setTotalXP(x => x + challenge.xp + bonus);
      setSolved(s => new Set([...s, challenge.id]));
    }
  };

  const codeLines = challenge.code.split('\n');
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Bug className="w-6 h-6 text-red-500"/>Debug Challenges</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Find and fix intentional bugs. Build debugging intuition.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-xl">
            <Trophy className="w-4 h-4 text-amber-600"/>
            <span className="text-sm font-bold text-amber-700 dark:text-amber-400">{totalXP} XP</span>
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold ${timeLeft < 30 ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300'}`}>
            <Timer className="w-4 h-4"/>{mins}:{secs}
          </div>
        </div>
      </div>

      {/* Challenge selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CHALLENGES.map((c, i) => (
          <button key={c.id} onClick={() => setIdx(i)} className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all ${i === idx ? 'bg-indigo-600 text-white' : solved.has(c.id) ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>
            {solved.has(c.id) ? '✓ ' : ''}{c.title}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Code */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 dark:text-white">{challenge.title}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[challenge.difficulty]}`}>{challenge.difficulty}</span>
              <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-full">{challenge.topic}</span>
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">+{challenge.xp} XP</span>
          </div>
          <div className="p-5">
            <p className="text-sm text-gray-600 dark:text-slate-300 mb-4">{challenge.description}</p>
            <div className="bg-gray-900 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-700">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400"/><div className="w-2.5 h-2.5 rounded-full bg-amber-400"/><div className="w-2.5 h-2.5 rounded-full bg-emerald-400"/>
                <span className="text-xs text-gray-400 ml-2 font-mono">buggy_code.js</span>
              </div>
              <div className="p-4 font-mono text-sm">
                {codeLines.map((line, i) => (
                  <div key={i} className={`flex gap-3 px-2 py-0.5 rounded ${i === challenge.bugLine - 1 ? 'bg-red-500/20 border-l-2 border-red-400' : ''}`}>
                    <span className="text-gray-600 select-none w-4 text-right flex-shrink-0">{i + 1}</span>
                    <span className={i === challenge.bugLine - 1 ? 'text-red-300' : 'text-green-300'}>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Fix */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">🔧 Your Fix</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 mb-2">Replace the buggy line with the correct code:</p>
            <textarea
              value={userFix} onChange={e => setUserFix(e.target.value)} disabled={submitted}
              rows={3} placeholder="Write the corrected line(s) here..."
              className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl p-3 text-sm font-mono text-gray-800 dark:text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
            />
            <div className="flex gap-2 mt-3">
              <button onClick={handleSubmit} disabled={!userFix.trim() || submitted}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-1.5">
                <CheckCircle className="w-4 h-4"/>Submit Fix
              </button>
              <button onClick={() => setHintIdx(h => Math.min(h + 1, challenge.hints.length - 1))} disabled={submitted || hintIdx >= challenge.hints.length - 1}
                className="px-4 py-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 rounded-xl text-sm font-bold hover:bg-amber-100 transition-colors disabled:opacity-40 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4"/>Hint
              </button>
            </div>
          </div>

          {/* Hints */}
          {hintIdx >= 0 && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
              <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-2 uppercase tracking-wider">💡 Hint {hintIdx + 1} of {challenge.hints.length}</p>
              <p className="text-sm text-amber-800 dark:text-amber-300">{challenge.hints[hintIdx]}</p>
            </div>
          )}

          {/* Result */}
          <AnimatePresence>
            {submitted && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-5 border ${correct ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'}`}>
                <div className="flex items-center gap-2 mb-3">
                  {correct ? <><CheckCircle className="w-5 h-5 text-emerald-600"/><span className="font-bold text-emerald-700 dark:text-emerald-400">Correct!</span></> : <><XCircle className="w-5 h-5 text-red-600"/><span className="font-bold text-red-700 dark:text-red-400">Not quite...</span></>}
                </div>
                <p className="text-sm text-gray-600 dark:text-slate-300 mb-3">{challenge.explanation}</p>
                <div className="bg-gray-900 rounded-xl p-3 font-mono text-sm text-emerald-400">{challenge.correction}</div>
                <div className="flex gap-2 mt-4">
                  {idx < CHALLENGES.length - 1 && (
                    <button onClick={() => setIdx(i => i + 1)} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">
                      Next Challenge <ChevronRight className="w-4 h-4"/>
                    </button>
                  )}
                  <button onClick={() => { setSubmitted(false); setUserFix(''); setHintIdx(-1); setTimeLeft(120); }}
                    className="px-4 py-2 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4"/>Retry
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-gray-900 dark:text-white">Progress</span>
          <span className="text-sm text-gray-500">{solved.size}/{CHALLENGES.length} solved</span>
        </div>
        <div className="w-full h-2.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${(solved.size / CHALLENGES.length) * 100}%` }}/>
        </div>
        <div className="flex gap-3 mt-4 flex-wrap">
          {CHALLENGES.map(c => (
            <div key={c.id} className={`text-xs px-3 py-1.5 rounded-lg font-semibold ${solved.has(c.id) ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>
              {solved.has(c.id) ? '✓ ' : ''}{c.title}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default DebugChallenges;
