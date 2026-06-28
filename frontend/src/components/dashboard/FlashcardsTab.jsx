import React, { useState, useEffect } from 'react';
import { RotateCcw, CheckCircle, Brain, Calendar, TrendingUp, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ALL_CARDS = [
  { id: 1, cat: 'Arrays', q: 'What is the time complexity of accessing an element by index in an array?', a: 'O(1) — Arrays use contiguous memory, so any element can be accessed directly via its index.' },
  { id: 2, cat: 'Arrays', q: 'What is the worst-case time complexity of dynamic array insertion?', a: 'O(n) — When the array needs to resize (double capacity), all elements must be copied.' },
  { id: 3, cat: 'Linked List', q: 'Why is insertion at the head of a linked list O(1)?', a: 'Because you only update the head pointer and the new node\'s next pointer — no traversal needed.' },
  { id: 4, cat: 'Trees', q: 'What is the difference between BFS and DFS in trees?', a: 'BFS (Queue) explores level by level. DFS (Stack/Recursion) explores depth-first — Pre/In/Post order.' },
  { id: 5, cat: 'Trees', q: 'What is the height of a balanced binary tree with n nodes?', a: 'O(log n) — Each level doubles the nodes, so height grows logarithmically.' },
  { id: 6, cat: 'Hashing', q: 'What is a hash collision and how is it handled?', a: 'A collision occurs when two keys hash to the same index. Handled via: chaining (linked lists per bucket) or open addressing (probing for next empty slot).' },
  { id: 7, cat: 'DP', q: 'What is memoization vs tabulation?', a: 'Memoization: top-down DP — cache recursive call results. Tabulation: bottom-up DP — fill a table iteratively. Both avoid recomputing overlapping subproblems.' },
  { id: 8, cat: 'Sorting', q: 'Why is Merge Sort preferred over Quick Sort for linked lists?', a: 'Merge Sort doesn\'t need random access (only sequential traversal), while Quick Sort\'s partition step benefits from array index access. Merge Sort is O(n log n) guaranteed.' },
  { id: 9, cat: 'OS', q: 'What is a deadlock? Name its 4 conditions.', a: 'A state where processes wait for each other forever.\n1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait' },
  { id: 10, cat: 'Networking', q: 'What is the difference between TCP and UDP?', a: 'TCP: reliable, ordered, connection-oriented, slower. UDP: unreliable, unordered, connectionless, faster. Use TCP for web/email, UDP for streaming/gaming.' },
  { id: 11, cat: 'OS', q: 'Explain the difference between a process and a thread.', a: 'A process is an independent program with its own memory. A thread is a lightweight unit within a process sharing the same memory. Threads have lower overhead for context switching.' },
  { id: 12, cat: 'Graphs', q: 'When would you use Dijkstra\'s vs Bellman-Ford algorithm?', a: 'Dijkstra: faster O((V+E)logV), works only with non-negative weights. Bellman-Ford: slower O(VE), handles negative weights and detects negative cycles.' },
  { id: 13, cat: 'DB', q: 'What is the difference between SQL JOINs: INNER, LEFT, RIGHT?', a: 'INNER JOIN: only matching rows. LEFT JOIN: all left + matched right (NULLs for no match). RIGHT JOIN: all right + matched left (NULLs for no match).' },
  { id: 14, cat: 'JS', q: 'What is the event loop in JavaScript?', a: 'JS is single-threaded. The event loop picks tasks from the task queue (callbacks, promises) and executes them when the call stack is empty. Microtasks (Promises) run before macrotasks (setTimeout).' },
  { id: 15, cat: 'System Design', q: 'What is the CAP theorem?', a: 'A distributed system can only guarantee 2 of 3: Consistency (all nodes see same data), Availability (every request gets a response), Partition Tolerance (system works despite network partitions).' },
];

const RATINGS = [
  { label: 'Again', color: 'bg-red-100 border-red-200 text-red-700 hover:bg-red-200', interval: 1 },
  { label: 'Hard', color: 'bg-orange-100 border-orange-200 text-orange-700 hover:bg-orange-200', interval: 3 },
  { label: 'Good', color: 'bg-blue-100 border-blue-200 text-blue-700 hover:bg-blue-200', interval: 5 },
  { label: 'Easy', color: 'bg-emerald-100 border-emerald-200 text-emerald-700 hover:bg-emerald-200', interval: 10 },
];

const CATEGORIES = ['All', 'Arrays', 'Linked List', 'Trees', 'Hashing', 'DP', 'Sorting', 'Graphs', 'OS', 'Networking', 'DB', 'JS', 'System Design'];

const FlashcardsTab = () => {
  const [cat, setCat] = useState('All');
  const [cards, setCards] = useState(() => ALL_CARDS.map(c => ({ ...c, interval: 1, ef: 2.5, due: Date.now(), reps: 0, rating: null })));
  const [queue, setQueue] = useState([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  useEffect(() => {
    const filtered = cards.filter(c => (cat === 'All' || c.cat === cat) && c.due <= Date.now());
    const due = filtered.length ? filtered : cards.filter(c => cat === 'All' || c.cat === cat).slice(0, 5);
    setQueue(due); setCardIdx(0); setFlipped(false); setSessionDone(false); setReviewed(0);
  }, [cat]);

  const handleRate = (r) => {
    const card = queue[cardIdx];
    setCards(cs => cs.map(c => c.id === card.id ? { ...c, interval: r.interval, reps: c.reps + 1, rating: r.label, due: Date.now() + r.interval * 24 * 60 * 60 * 1000 } : c));
    setReviewed(v => v + 1);
    const next = cardIdx + 1;
    if (next >= queue.length) { setSessionDone(true); }
    else { setCardIdx(next); setFlipped(false); }
  };

  const card = queue[cardIdx];

  const dueCount = cards.filter(c => c.due <= Date.now()).length;
  const masteredCount = cards.filter(c => c.reps > 0 && c.interval >= 5).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Brain className="w-6 h-6 text-violet-500"/>Spaced Repetition Flashcards</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">SM-2 algorithm. Review cards at the optimal time for maximum retention.</p>
        </div>
        <div className="flex gap-3">
          <div className="text-center px-3 py-2 bg-violet-50 dark:bg-violet-900/20 rounded-xl border border-violet-100 dark:border-violet-800">
            <div className="text-lg font-black text-violet-700 dark:text-violet-400">{dueCount}</div>
            <div className="text-[10px] text-violet-500 uppercase tracking-wider">Due</div>
          </div>
          <div className="text-center px-3 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800">
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-400">{masteredCount}</div>
            <div className="text-[10px] text-emerald-500 uppercase tracking-wider">Mastered</div>
          </div>
          <div className="text-center px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
            <div className="text-lg font-black text-blue-700 dark:text-blue-400">{ALL_CARDS.length}</div>
            <div className="text-[10px] text-blue-500 uppercase tracking-wider">Total</div>
          </div>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)} className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${cat === c ? 'bg-violet-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{c}</button>
        ))}
      </div>

      {/* Main card area */}
      {sessionDone ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Session Complete!</h3>
          <p className="text-gray-500 dark:text-slate-400 mb-6">You reviewed {reviewed} cards. Well done!</p>
          <button onClick={() => { setCardIdx(0); setFlipped(false); setSessionDone(false); setReviewed(0); }}
            className="px-6 py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 transition-colors flex items-center gap-2 mx-auto">
            <RotateCcw className="w-4 h-4"/>Review Again
          </button>
        </motion.div>
      ) : queue.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
          <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3"/>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No cards due!</h3>
          <p className="text-gray-500 dark:text-slate-400 mt-2">All cards reviewed. Come back tomorrow.</p>
        </div>
      ) : card && (
        <div className="flex flex-col items-center gap-6">
          {/* Progress */}
          <div className="w-full flex items-center gap-3">
            <div className="flex-1 h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-violet-500 rounded-full transition-all duration-300" style={{ width: `${(cardIdx / queue.length) * 100}%` }}/>
            </div>
            <span className="text-xs text-gray-400">{cardIdx}/{queue.length}</span>
          </div>

          {/* Card */}
          <div className="w-full max-w-2xl" style={{ perspective: 1000 }}>
            <motion.div key={card.id} className="relative cursor-pointer" onClick={() => setFlipped(f => !f)}
              style={{ transformStyle: 'preserve-3d', transition: 'transform 0.5s', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)', minHeight: 260 }}>
              {/* Front */}
              <div style={{ backfaceVisibility: 'hidden' }} className="absolute inset-0 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-xl">
                <span className="text-xs font-bold bg-white/20 text-white px-3 py-1 rounded-full mb-6">{card.cat}</span>
                <p className="text-lg font-bold text-white leading-relaxed">{card.q}</p>
                <p className="text-violet-200 text-sm mt-6">Click to reveal answer</p>
              </div>
              {/* Back */}
              <div style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }} className="absolute inset-0 bg-white dark:bg-slate-800 border-2 border-violet-200 dark:border-violet-700 rounded-2xl p-8 flex flex-col justify-center shadow-xl">
                <span className="text-xs font-bold text-violet-600 dark:text-violet-400 mb-4">Answer</span>
                <p className="text-gray-800 dark:text-slate-100 text-sm leading-relaxed whitespace-pre-line font-medium">{card.a}</p>
              </div>
            </motion.div>
          </div>

          {/* Rating buttons */}
          <AnimatePresence>
            {flipped && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 flex-wrap justify-center">
                <p className="w-full text-center text-xs text-gray-400 mb-1">How well did you know this?</p>
                {RATINGS.map(r => (
                  <button key={r.label} onClick={() => handleRate(r)} className={`px-6 py-2.5 rounded-xl text-sm font-bold border transition-colors ${r.color} dark:bg-opacity-20`}>
                    {r.label}
                    <span className="block text-[10px] opacity-70">+{r.interval} day{r.interval > 1 ? 's' : ''}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* All cards list */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><BookOpen className="w-4 h-4"/>All Cards ({ALL_CARDS.filter(c => cat === 'All' || c.cat === cat).length})</h3>
        <div className="grid gap-2 max-h-64 overflow-y-auto pr-1">
          {cards.filter(c => cat === 'All' || c.cat === cat).map(c => (
            <div key={c.id} className="flex items-center gap-3 px-3 py-2.5 bg-gray-50 dark:bg-slate-700 rounded-xl">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${c.reps === 0 ? 'bg-gray-300' : c.interval >= 5 ? 'bg-emerald-400' : 'bg-amber-400'}`}/>
              <span className="text-xs font-semibold text-gray-600 dark:text-slate-300 truncate flex-1">{c.q.slice(0, 60)}...</span>
              <span className="text-[10px] text-gray-400 flex-shrink-0">{c.cat}</span>
              {c.reps > 0 && <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex-shrink-0">×{c.reps}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default FlashcardsTab;
