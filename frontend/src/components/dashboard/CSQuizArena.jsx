import React, { useState, useEffect, useRef } from 'react';
import { Brain, CheckCircle, XCircle, Timer, Trophy, RotateCcw, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const QUESTION_BANK = {
  OS: [
    { q: 'Which scheduling algorithm can cause starvation?', opts: ['Round Robin', 'FCFS', 'Priority Scheduling', 'SJF (Preemptive)'], ans: 2, exp: 'Priority Scheduling can starve low-priority processes if high-priority ones keep arriving.' },
    { q: 'What is thrashing in OS?', opts: ['CPU overheating', 'Excessive page faults causing constant swapping', 'Memory corruption', 'Stack overflow'], ans: 1, exp: 'Thrashing occurs when a process spends more time paging than executing, due to insufficient memory.' },
    { q: 'What is a semaphore used for?', opts: ['Memory management', 'File encryption', 'Process synchronization', 'CPU scheduling'], ans: 2, exp: 'Semaphores are used to control access to shared resources and coordinate process synchronization.' },
  ],
  Networking: [
    { q: 'What layer of OSI is responsible for routing?', opts: ['Data Link', 'Network', 'Transport', 'Session'], ans: 1, exp: 'The Network layer (Layer 3) is responsible for routing packets between networks using IP addresses.' },
    { q: 'What does DNS stand for and what does it do?', opts: ['Dynamic Network System', 'Domain Name System — maps names to IPs', 'Data Node Service', 'Distributed Naming Server'], ans: 1, exp: 'DNS (Domain Name System) translates human-readable domain names into IP addresses.' },
    { q: 'What is the difference between HTTP and HTTPS?', opts: ['Speed', 'HTTPS uses TLS/SSL encryption', 'HTTP is newer', 'Port numbers only'], ans: 1, exp: 'HTTPS adds TLS/SSL encryption over HTTP, securing data in transit.' },
  ],
  'Data Structures': [
    { q: 'What is the time complexity of searching in a balanced BST?', opts: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], ans: 2, exp: 'In a balanced BST, each comparison halves the search space, giving O(log n) time.' },
    { q: 'Which data structure uses LIFO order?', opts: ['Queue', 'Stack', 'Heap', 'Deque'], ans: 1, exp: 'Stack follows Last-In-First-Out (LIFO). The last element pushed is the first to be popped.' },
    { q: 'What is the worst-case complexity of Quicksort?', opts: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], ans: 2, exp: 'When the pivot is always the smallest or largest element (e.g., sorted array), Quicksort degrades to O(n²).' },
  ],
  Databases: [
    { q: 'What does ACID stand for in databases?', opts: ['Array, Code, Index, Data', 'Atomicity, Consistency, Isolation, Durability', 'Access, Control, Integrity, Dependency', 'Async, Commit, Index, Delete'], ans: 1, exp: 'ACID properties ensure reliable database transactions: Atomicity, Consistency, Isolation, Durability.' },
    { q: 'What is a foreign key?', opts: ['Primary key of another table', 'A key stored outside the DB', 'An encrypted primary key', 'A composite key'], ans: 0, exp: 'A foreign key references the primary key of another table, establishing a relationship between tables.' },
    { q: 'What is database normalization?', opts: ['Making the DB faster', 'Organizing data to reduce redundancy', 'Encrypting data', 'Backing up data'], ans: 1, exp: 'Normalization organizes relational data to reduce redundancy and improve data integrity through normal forms (1NF, 2NF, 3NF, BCNF).' },
  ],
  Algorithms: [
    { q: 'Which algorithm guarantees O(n log n) in all cases?', opts: ['Quick Sort', 'Bubble Sort', 'Merge Sort', 'Insertion Sort'], ans: 2, exp: 'Merge Sort always divides in half and merges — O(n log n) best, average, and worst case.' },
    { q: 'What is the key idea behind dynamic programming?', opts: ['Divide and conquer', 'Greedy choices', 'Storing overlapping subproblem results', 'Backtracking'], ans: 2, exp: 'DP stores results of overlapping subproblems to avoid redundant computation, using memoization or tabulation.' },
    { q: 'What does BFS use to track nodes to visit?', opts: ['Stack', 'Queue', 'Priority Queue', 'Array'], ans: 1, exp: 'BFS uses a Queue (FIFO) to explore nodes level by level, ensuring shortest path in unweighted graphs.' },
  ],
};

const TOPICS = Object.keys(QUESTION_BANK);
const TIMER = 20;

const CSQuizArena = () => {
  const [topic, setTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER);
  const [answers, setAnswers] = useState([]);
  const timerRef = useRef(null);

  const startQuiz = (t) => {
    const qs = [...QUESTION_BANK[t]].sort(() => Math.random() - 0.5);
    setTopic(t); setQuestions(qs); setQIdx(0); setSelected(null); setSubmitted(false);
    setScore(0); setDone(false); setTimeLeft(TIMER); setAnswers([]);
  };

  useEffect(() => {
    if (!topic || done || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); handleSubmit(null); return 0; } return t - 1; });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [qIdx, topic, done]);

  const handleSubmit = (opt) => {
    clearInterval(timerRef.current);
    const isCorrect = opt === questions[qIdx]?.ans;
    setSelected(opt); setSubmitted(true);
    if (isCorrect) setScore(s => s + 1);
    setAnswers(a => [...a, { q: questions[qIdx]?.q, selected: opt, correct: questions[qIdx]?.ans, isCorrect }]);
  };

  const next = () => {
    if (qIdx + 1 >= questions.length) { setDone(true); return; }
    setQIdx(i => i + 1); setSelected(null); setSubmitted(false); setTimeLeft(TIMER);
  };

  const q = questions[qIdx];
  const pct = Math.round((score / questions.length) * 100);

  if (!topic) return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Brain className="w-6 h-6 text-pink-500"/>CS Theory Quiz Arena</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Test your CS fundamentals. 20 seconds per question. Choose a topic to begin.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOPICS.map((t, i) => {
          const emojis = ['💻', '🌐', '🗂️', '🗄️', '⚡'];
          return (
            <motion.button key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              onClick={() => startQuiz(t)}
              className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 text-left hover:border-pink-300 dark:hover:border-pink-700 hover:shadow-lg transition-all group">
              <div className="text-3xl mb-3">{emojis[i] || '📚'}</div>
              <h3 className="font-black text-gray-900 dark:text-white group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">{t}</h3>
              <p className="text-xs text-gray-400 mt-1">{QUESTION_BANK[t].length} questions · 20s each</p>
              <div className="mt-4 flex items-center gap-1 text-xs text-pink-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity">Start Quiz <ChevronRight className="w-3 h-3"/></div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );

  if (done) return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
        <div className="text-5xl mb-4">{pct >= 80 ? '🏆' : pct >= 60 ? '⭐' : '📖'}</div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{pct >= 80 ? 'Excellent!' : pct >= 60 ? 'Good Job!' : 'Keep Studying!'}</h2>
        <p className="text-gray-500 dark:text-slate-400 mb-6">{score}/{questions.length} correct — {pct}%</p>
        <div className="w-full h-4 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden max-w-sm mx-auto mb-8">
          <div className={`h-full rounded-full transition-all duration-1000 ${pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }}/>
        </div>
        <div className="grid gap-3 text-left max-w-lg mx-auto mb-8">
          {answers.map((a, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${a.isCorrect ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
              {a.isCorrect ? <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5"/> : <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5"/>}
              <div>
                <p className="text-xs font-semibold text-gray-700 dark:text-slate-200">{a.q}</p>
                {!a.isCorrect && <p className="text-xs text-gray-400 mt-1">Correct: {questions[i]?.opts?.[a.correct]}</p>}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 justify-center">
          <button onClick={() => startQuiz(topic)} className="px-6 py-3 bg-pink-600 text-white rounded-xl font-bold hover:bg-pink-700 flex items-center gap-2"><RotateCcw className="w-4 h-4"/>Retry</button>
          <button onClick={() => setTopic(null)} className="px-6 py-3 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl font-bold hover:bg-gray-200">Choose Topic</button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">{topic} Quiz</h2>
          <p className="text-sm text-gray-500 mt-1">Question {qIdx + 1} of {questions.length}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-sm ${timeLeft <= 5 ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400 animate-pulse' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300'}`}>
            <Timer className="w-4 h-4"/>{timeLeft}s
          </div>
          <div className="bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-1">
            <Trophy className="w-4 h-4"/>{score}/{qIdx}
          </div>
        </div>
      </div>

      <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className="h-full bg-pink-500 rounded-full transition-all duration-300" style={{ width: `${(qIdx / questions.length) * 100}%` }}/>
      </div>

      {q && (
        <AnimatePresence mode="wait">
          <motion.div key={qIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-2 h-2 rounded-full ${timeLeft <= 5 ? 'bg-red-500 animate-pulse' : 'bg-pink-500'}`}/>
                <span className="text-xs font-bold text-gray-400">Question {qIdx + 1}</span>
              </div>
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-6">{q.q}</h3>
              <div className="grid gap-3">
                {q.opts.map((opt, i) => {
                  let cls = 'bg-gray-50 dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-200';
                  if (submitted) {
                    if (i === q.ans) cls = 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200';
                    else if (i === selected) cls = 'bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-800 dark:text-red-200';
                  } else if (selected === i) cls = 'bg-pink-50 dark:bg-pink-900/30 border-pink-300 dark:border-pink-700 text-pink-800 dark:text-pink-200';
                  return (
                    <button key={i} onClick={() => !submitted && handleSubmit(i)} disabled={submitted}
                      className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${cls} ${!submitted ? 'hover:border-pink-300 cursor-pointer' : 'cursor-default'}`}>
                      <span className="font-black mr-2">{String.fromCharCode(65+i)}.</span>{opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                  className={`mt-4 p-4 rounded-xl text-sm ${selected === q.ans ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200' : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'}`}>
                  <p className="font-bold mb-1">{selected === q.ans ? '✓ Correct!' : '✗ Incorrect'}</p>
                  <p className="opacity-80">{q.exp}</p>
                  <button onClick={next} className="mt-3 flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                    {qIdx + 1 < questions.length ? 'Next Question' : 'See Results'} <ChevronRight className="w-3 h-3"/>
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};
export default CSQuizArena;
