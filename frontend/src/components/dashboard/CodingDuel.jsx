import React, { useState, useEffect, useRef } from 'react';
import { Swords, Trophy, Clock, CheckCircle, XCircle, Users, Zap, Crown, Play, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DUEL_PROBLEMS = [
  {
    id: 1, title: 'Reverse a String', difficulty: 'Easy', timeLimit: 120,
    description: 'Write a function that reverses a string without using the built-in .reverse() method.',
    examples: [{ input: '"hello"', output: '"olleh"' }, { input: '"world"', output: '"dlrow"' }],
    solution: 'reverse',
  },
  {
    id: 2, title: 'Count Vowels', difficulty: 'Easy', timeLimit: 90,
    description: 'Count the number of vowels (a,e,i,o,u) in a given string. Case insensitive.',
    examples: [{ input: '"hello"', output: '2' }, { input: '"OpenAI"', output: '4' }],
    solution: 'vowel',
  },
  {
    id: 3, title: 'FizzBuzz', difficulty: 'Easy', timeLimit: 60,
    description: 'Print numbers 1 to N. For multiples of 3 print "Fizz", for 5 print "Buzz", for both print "FizzBuzz".',
    examples: [{ input: 'n=5', output: '1,2,Fizz,4,Buzz' }, { input: 'n=15', output: '...,FizzBuzz' }],
    solution: 'fizz',
  },
  {
    id: 4, title: 'Check Palindrome', difficulty: 'Medium', timeLimit: 120,
    description: 'Check if a given string is a palindrome, considering only alphanumeric characters and ignoring case.',
    examples: [{ input: '"racecar"', output: 'true' }, { input: '"hello"', output: 'false' }],
    solution: 'palindrome',
  },
  {
    id: 5, title: 'Find Max Subarray Sum', difficulty: 'Hard', timeLimit: 180,
    description: "Kadane's Algorithm: find the contiguous subarray with the largest sum.",
    examples: [{ input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6' }, { input: '[1]', output: '1' }],
    solution: 'kadane|maxSubArray|maxSum',
  },
];

const OPPONENTS = [
  { name: 'alex_c', level: 'Advanced', avatar: 'A', rating: 1842, win: 64 },
  { name: 'priya_d', level: 'Intermediate', avatar: 'P', rating: 1654, win: 58 },
  { name: 'neo_algo', level: 'Expert', avatar: 'N', rating: 2100, win: 72 },
];

const DIFF_COLORS = { Easy: 'text-emerald-600 bg-emerald-50', Medium: 'text-amber-600 bg-amber-50', Hard: 'text-red-600 bg-red-50' };

const CodingDuel = () => {
  const [phase, setPhase] = useState('lobby'); // lobby | finding | ready | duel | result
  const [opponent, setOpponent] = useState(null);
  const [problem, setProblem] = useState(null);
  const [myCode, setMyCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(120);
  const [submitted, setSubmitted] = useState(false);
  const [opponentDone, setOpponentDone] = useState(false);
  const [opponentTime, setOpponentTime] = useState(null);
  const [myTime, setMyTime] = useState(null);
  const [myResult, setMyResult] = useState(null);
  const [history, setHistory] = useState([
    { opponent: 'alex_c', result: 'win', problem: 'Two Sum', time: 45, date: '2 hours ago' },
    { opponent: 'priya_d', result: 'loss', problem: 'Binary Search', time: 92, date: 'Yesterday' },
    { opponent: 'neo_algo', result: 'win', problem: 'Reverse String', time: 28, date: '3 days ago' },
  ]);
  const timerRef = useRef(null);

  const startMatchmaking = (opp) => {
    setOpponent(opp); setPhase('finding');
    setTimeout(() => { setProblem(DUEL_PROBLEMS[Math.floor(Math.random() * DUEL_PROBLEMS.length)]); setPhase('ready'); }, 2000);
  };

  const startDuel = () => {
    setPhase('duel'); setMyCode('// Your solution here\nfunction solve() {\n  \n}');
    setTimeLeft(problem.timeLimit); setSubmitted(false); setOpponentDone(false);
    // Simulate opponent coding
    const oppDelay = Math.floor(Math.random() * (problem.timeLimit * 0.8 - 20)) + 20;
    setTimeout(() => { setOpponentDone(true); setOpponentTime(oppDelay); }, oppDelay * 1000);
  };

  useEffect(() => {
    if (phase !== 'duel' || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); handleSubmit(false); return 0; } return t - 1; });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, submitted]);

  const handleSubmit = (manual = true) => {
    clearInterval(timerRef.current);
    const elapsed = problem.timeLimit - timeLeft;
    setSubmitted(true); setMyTime(elapsed);
    const correct = myCode.toLowerCase().includes(problem.solution.split('|')[0]);
    setMyResult(correct);
    setTimeout(() => {
      const won = correct && (!opponentDone || elapsed < opponentTime);
      setHistory(h => [{ opponent: opponent.name, result: won ? 'win' : 'loss', problem: problem.title, time: elapsed, date: 'just now' }, ...h.slice(0, 4)]);
      setPhase('result');
    }, 1500);
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  if (phase === 'lobby') return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Swords className="w-6 h-6 text-rose-500"/>1v1 Coding Duels</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Challenge other coders. Same problem, race to solve first. Your rating is on the line.</p>
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-gray-900 dark:text-white">Choose Opponent</h3>
          {OPPONENTS.map((opp, i) => (
            <motion.div key={opp.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-rose-500 to-pink-600 text-white font-black flex items-center justify-center text-lg">{opp.avatar}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2"><span className="font-bold text-gray-900 dark:text-white">{opp.name}</span><span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 px-2 py-0.5 rounded-full">{opp.level}</span></div>
                <div className="text-xs text-gray-400 mt-0.5">Rating: {opp.rating} · {opp.win}% win rate</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startMatchmaking(opp)} className="px-4 py-2 bg-rose-600 text-white rounded-xl text-sm font-bold hover:bg-rose-700 flex items-center gap-1.5 transition-colors"><Swords className="w-4 h-4"/>Challenge</button>
              </div>
            </motion.div>
          ))}
          <button onClick={() => startMatchmaking({ name: 'Random Opponent', avatar: '?', rating: 1600, level: 'Matched', win: 50 })}
            className="w-full py-3 border-2 border-dashed border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 rounded-2xl text-sm font-bold hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors flex items-center justify-center gap-2">
            <Users className="w-4 h-4"/>Quick Match (Random Opponent)
          </button>
        </div>
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-500"/>My Record</h4>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[['Wins', history.filter(h=>h.result==='win').length, 'text-emerald-600'], ['Losses', history.filter(h=>h.result==='loss').length, 'text-red-500'], ['Rating', '1724', 'text-indigo-600'], ['Streak', '2W', 'text-amber-600']].map(([l,v,c]) => (
                <div key={l} className="text-center bg-gray-50 dark:bg-slate-700 rounded-xl p-2"><div className={`text-xl font-black ${c}`}>{v}</div><div className="text-xs text-gray-400">{l}</div></div>
              ))}
            </div>
            <div className="space-y-2">
              {history.map((h, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className={`font-bold ${h.result === 'win' ? 'text-emerald-600' : 'text-red-500'}`}>{h.result === 'win' ? 'W' : 'L'}</span>
                  <span className="text-gray-600 dark:text-slate-300 flex-1">{h.opponent} · {h.problem}</span>
                  <span className="text-gray-400">{h.time}s</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (phase === 'finding') return (
    <div className="flex flex-col items-center justify-center py-24 space-y-6">
      <div className="relative"><div className="w-20 h-20 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center"><Swords className="w-10 h-10 text-rose-500 animate-pulse"/></div></div>
      <h3 className="text-xl font-black text-gray-900 dark:text-white">Finding match...</h3>
      <p className="text-gray-400">Connecting to {opponent?.name}</p>
      <div className="flex gap-1">{[0,1,2].map(i=><div key={i} className="w-2 h-2 rounded-full bg-rose-400 animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>)}</div>
    </div>
  );

  if (phase === 'ready') return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-16 space-y-6">
      <div className="flex items-center gap-6">
        <div className="text-center"><div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl flex items-center justify-center mb-2">Y</div><span className="text-sm font-bold text-gray-700 dark:text-slate-200">You</span></div>
        <div className="text-3xl font-black text-gray-400">VS</div>
        <div className="text-center"><div className="w-16 h-16 rounded-2xl bg-rose-600 text-white font-black text-2xl flex items-center justify-center mb-2">{opponent?.avatar}</div><span className="text-sm font-bold text-gray-700 dark:text-slate-200">{opponent?.name}</span></div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6 text-center max-w-md">
        <div className="flex items-center gap-2 justify-center mb-3">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${DIFF_COLORS[problem?.difficulty]}`}>{problem?.difficulty}</span>
          <h3 className="font-black text-gray-900 dark:text-white">{problem?.title}</h3>
        </div>
        <p className="text-sm text-gray-600 dark:text-slate-300 mb-2">{problem?.description}</p>
        <div className="flex items-center gap-1.5 justify-center text-xs text-gray-400"><Clock className="w-3 h-3"/>{problem?.timeLimit}s time limit</div>
      </div>
      <button onClick={startDuel} className="px-8 py-3 bg-rose-600 text-white rounded-2xl font-black text-lg hover:bg-rose-700 transition-colors flex items-center gap-2 shadow-lg shadow-rose-200 dark:shadow-rose-900/40">
        <Swords className="w-5 h-5"/>Start Duel!
      </button>
    </motion.div>
  );

  if (phase === 'duel') return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h3 className="font-black text-gray-900 dark:text-white text-lg">{problem?.title}</h3><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${DIFF_COLORS[problem?.difficulty]}`}>{problem?.difficulty}</span></div>
        <div className="flex items-center gap-4">
          {opponentDone && <span className="text-xs font-bold text-rose-600 animate-pulse">⚡ {opponent?.name} submitted!</span>}
          <div className={`px-4 py-2 rounded-xl font-black text-lg font-mono ${timeLeft < 30 ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200'}`}>{mins}:{secs}</div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4">
          <p className="text-sm text-gray-600 dark:text-slate-300 mb-3">{problem?.description}</p>
          {problem?.examples.map((ex, i) => (
            <div key={i} className="bg-gray-50 dark:bg-slate-700 rounded-xl p-3 mb-2 text-xs font-mono">
              <div className="text-gray-500">Input: {ex.input}</div><div className="text-emerald-600">Output: {ex.output}</div>
            </div>
          ))}
        </div>
        <div className="bg-gray-900 rounded-2xl overflow-hidden flex flex-col">
          <textarea value={myCode} onChange={e => setMyCode(e.target.value)} disabled={submitted}
            className="flex-1 bg-gray-900 text-green-300 font-mono text-sm p-4 resize-none focus:outline-none min-h-48 disabled:opacity-60" spellCheck={false}/>
          <div className="p-3 border-t border-gray-700">
            <button onClick={() => handleSubmit(true)} disabled={submitted || !myCode.trim()}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors">
              {submitted ? <><CheckCircle className="w-4 h-4"/>Submitted!</> : <><Zap className="w-4 h-4"/>Submit Solution</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (phase === 'result') {
    const won = myResult && (!opponentDone || myTime < opponentTime);
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-16 space-y-6">
        <div className="text-6xl">{won ? '🏆' : myResult ? '⭐' : '💡'}</div>
        <h2 className={`text-3xl font-black ${won ? 'text-emerald-600' : 'text-red-500'}`}>{won ? 'You Won!' : opponentDone && !myResult ? 'Opponent Won' : 'Time Up!'}</h2>
        <div className="flex gap-6">
          <div className="text-center bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 px-6 py-4">
            <div className="text-xs text-gray-400 mb-1">Your time</div><div className="text-2xl font-black text-indigo-600">{myTime}s</div>
            <div className={`text-xs font-bold mt-1 ${myResult ? 'text-emerald-600' : 'text-red-500'}`}>{myResult ? '✓ Correct' : '✗ Wrong'}</div>
          </div>
          {opponentDone && (
            <div className="text-center bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 px-6 py-4">
              <div className="text-xs text-gray-400 mb-1">{opponent?.name}</div><div className="text-2xl font-black text-rose-600">{opponentTime}s</div>
              <div className="text-xs font-bold mt-1 text-emerald-600">✓ Correct</div>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setPhase('lobby'); setOpponent(null); setProblem(null); }} className="px-6 py-3 bg-rose-600 text-white rounded-2xl font-bold hover:bg-rose-700 flex items-center gap-2"><RotateCcw className="w-4 h-4"/>Play Again</button>
        </div>
      </motion.div>
    );
  }
  return null;
};
export default CodingDuel;
