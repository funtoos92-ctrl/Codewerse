import React, { useState } from 'react';
import { Network, Lock, Unlock, ChevronRight, Star, BookOpen, ZoomIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NODES = [
  { id: 'arrays', label: 'Arrays', x: 300, y: 50, status: 'mastered', cat: 'DSA', desc: 'Contiguous memory blocks. Random access O(1), search O(n), insert O(n).' },
  { id: 'sorting', label: 'Sorting', x: 150, y: 160, status: 'mastered', cat: 'DSA', desc: 'Arrange elements in order. Bubble O(n²), Merge O(n log n), Quick O(n log n) avg.' },
  { id: 'bsearch', label: 'Binary Search', x: 450, y: 160, status: 'mastered', cat: 'DSA', desc: 'Halve search space each step. Requires sorted array. O(log n).' },
  { id: 'linkedlist', label: 'Linked List', x: 80, y: 280, status: 'learning', cat: 'DSA', desc: 'Nodes with pointer to next. Insert O(1) at head, search O(n).' },
  { id: 'stacks', label: 'Stacks & Queues', x: 250, y: 280, status: 'learning', cat: 'DSA', desc: 'LIFO (Stack) and FIFO (Queue). Push/pop O(1). Used in DFS/BFS.' },
  { id: 'trees', label: 'Trees', x: 450, y: 280, status: 'unlocked', cat: 'DSA', desc: 'Hierarchical structure. BST search O(log n) avg. DFS and BFS traversals.' },
  { id: 'hashing', label: 'Hash Maps', x: 620, y: 160, status: 'mastered', cat: 'DSA', desc: 'Key-value store with O(1) avg lookup. Collision handling via chaining/probing.' },
  { id: 'graphs', label: 'Graphs', x: 350, y: 400, status: 'locked', cat: 'DSA', desc: 'Nodes and edges. BFS O(V+E), DFS O(V+E), Dijkstra O((V+E)logV).' },
  { id: 'dp', label: 'Dynamic Programming', x: 150, y: 500, status: 'locked', cat: 'DSA', desc: 'Break problems into subproblems. Memoization + Tabulation. Knapsack, LCS, LIS.' },
  { id: 'heaps', label: 'Heaps', x: 550, y: 400, status: 'locked', cat: 'DSA', desc: 'Binary heap: insert O(log n), extract-min O(log n). Used in priority queues.' },
  { id: 'trie', label: 'Trie', x: 700, y: 300, status: 'locked', cat: 'DSA', desc: 'Prefix tree for strings. Search/insert O(L). Used for autocomplete, spell check.' },
  { id: 'recursion', label: 'Recursion', x: 80, y: 160, status: 'mastered', cat: 'Fundamentals', desc: 'Functions calling themselves. Base case + recursive case. Stack memory O(depth).' },
  { id: 'complexity', label: 'Big-O Analysis', x: 600, y: 50, status: 'mastered', cat: 'Fundamentals', desc: 'Asymptotic analysis of time and space. Best/avg/worst cases.' },
  { id: 'backtracking', label: 'Backtracking', x: 50, y: 400, status: 'locked', cat: 'Algorithms', desc: 'Explore choices, backtrack when dead end. Used in N-Queens, Sudoku, Subsets.' },
  { id: 'greedy', label: 'Greedy', x: 700, y: 460, status: 'locked', cat: 'Algorithms', desc: 'Locally optimal choices for global optimum. Activity selection, Huffman coding.' },
];

const EDGES = [
  ['arrays', 'sorting'], ['arrays', 'bsearch'], ['arrays', 'hashing'], ['recursion', 'sorting'],
  ['sorting', 'linkedlist'], ['sorting', 'stacks'], ['bsearch', 'trees'], ['hashing', 'trie'],
  ['linkedlist', 'stacks'], ['stacks', 'graphs'], ['trees', 'graphs'], ['trees', 'heaps'],
  ['graphs', 'dp'], ['graphs', 'backtracking'], ['heaps', 'greedy'], ['complexity', 'bsearch'],
];

const STATUS_STYLES = {
  mastered: { fill: '#10b981', stroke: '#059669', text: 'white', label: '✓ Mastered' },
  learning: { fill: '#6366f1', stroke: '#4f46e5', text: 'white', label: '📖 Learning' },
  unlocked: { fill: '#f59e0b', stroke: '#d97706', text: 'white', label: '🔓 Unlocked' },
  locked: { fill: '#e2e8f0', stroke: '#cbd5e1', text: '#94a3b8', label: '🔒 Locked' },
};

const ConceptMapTab = () => {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');
  const [zoom, setZoom] = useState(1);
  const cats = ['All', 'DSA', 'Fundamentals', 'Algorithms'];
  const filtered = filter === 'All' ? NODES : NODES.filter(n => n.cat === filter);
  const nodeIds = new Set(filtered.map(n => n.id));
  const visEdges = EDGES.filter(([a, b]) => nodeIds.has(a) && nodeIds.has(b));

  const masterCount = NODES.filter(n => n.status === 'mastered').length;
  const learningCount = NODES.filter(n => n.status === 'learning').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Network className="w-6 h-6 text-cyan-500"/>Concept Knowledge Map</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">See how concepts connect. Click any node to explore prerequisites and unlocks.</p>
        </div>
        <div className="flex gap-3">
          {[['mastered', '#10b981'], ['learning', '#6366f1'], ['unlocked', '#f59e0b'], ['locked', '#cbd5e1']].map(([s, c]) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ background: c }}/>
              <span className="text-xs capitalize text-gray-500 dark:text-slate-400">{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[['Mastered', masterCount, 'text-emerald-600', 'bg-emerald-50 dark:bg-emerald-900/20'],
          ['Learning', learningCount, 'text-indigo-600', 'bg-indigo-50 dark:bg-indigo-900/20'],
          ['Unlocked', NODES.filter(n=>n.status==='unlocked').length, 'text-amber-600', 'bg-amber-50 dark:bg-amber-900/20'],
          ['Total', NODES.length, 'text-gray-600', 'bg-gray-50 dark:bg-slate-700']].map(([l,v,tc,bg])=>(
          <div key={l} className={`${bg} rounded-xl p-3 text-center border border-gray-100 dark:border-slate-600`}>
            <div className={`text-2xl font-black ${tc}`}>{v}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400">{l}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${filter === c ? 'bg-cyan-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{c}</button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setZoom(z => Math.max(0.6, z - 0.1))} className="px-2 py-1 bg-gray-100 dark:bg-slate-700 rounded-lg text-sm font-bold text-gray-600">−</button>
          <span className="text-xs text-gray-400">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(1.4, z + 0.1))} className="px-2 py-1 bg-gray-100 dark:bg-slate-700 rounded-lg text-sm font-bold text-gray-600">+</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden" style={{ height: 500 }}>
          <svg width="100%" height="100%" viewBox="0 0 780 570" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', transition: 'transform 0.2s' }}>
            {visEdges.map(([a, b], i) => {
              const na = NODES.find(n => n.id === a), nb = NODES.find(n => n.id === b);
              return na && nb ? <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray={nb.status === 'locked' ? '4,3' : ''}/> : null;
            })}
            {filtered.map(node => {
              const s = STATUS_STYLES[node.status];
              return (
                <g key={node.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(selected?.id === node.id ? null : node)}>
                  <circle cx={node.x} cy={node.y} r={node.id === selected?.id ? 38 : 32} fill={s.fill} stroke={s.stroke} strokeWidth={node.id === selected?.id ? 3 : 1.5} style={{ transition: 'all 0.2s', filter: node.id === selected?.id ? 'drop-shadow(0 0 8px rgba(0,0,0,0.3))' : '' }}/>
                  {node.status === 'locked' && <text x={node.x} y={node.y - 10} textAnchor="middle" fontSize="14" fill={s.text}>🔒</text>}
                  <text x={node.x} y={node.status === 'locked' ? node.y + 6 : node.y + 5} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={s.text} style={{ pointerEvents: 'none' }}>
                    {node.label.length > 10 ? node.label.split(' ').map((w, i) => <tspan key={i} x={node.x} dy={i === 0 ? (node.label.split(' ').length > 1 ? -6 : 0) : 12}>{w}</tspan>) : node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          {selected ? (
            <motion.div key={selected.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full" style={{ background: STATUS_STYLES[selected.status].fill }}/>
                <h3 className="font-black text-gray-900 dark:text-white">{selected.label}</h3>
              </div>
              <span className="text-xs font-bold bg-gray-100 dark:bg-slate-700 text-gray-500 px-2 py-0.5 rounded-full">{selected.cat}</span>
              <p className="text-sm text-gray-600 dark:text-slate-300 mt-3">{selected.desc}</p>
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Status</p>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${selected.status === 'mastered' ? 'bg-emerald-100 text-emerald-700' : selected.status === 'learning' ? 'bg-indigo-100 text-indigo-700' : selected.status === 'unlocked' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                  {STATUS_STYLES[selected.status].label}
                </span>
              </div>
              <div className="mt-3">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Connects to</p>
                <div className="flex flex-wrap gap-1">
                  {EDGES.filter(([a,b])=>a===selected.id||b===selected.id).map(([a,b])=>{const other=a===selected.id?b:a;const n=NODES.find(nd=>nd.id===other);return n?<span key={other} className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-2 py-0.5 rounded-full">{n.label}</span>:null;})}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-gray-50 dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-slate-700 p-6 text-center">
              <Network className="w-8 h-8 text-gray-300 dark:text-slate-600 mx-auto mb-2"/>
              <p className="text-sm text-gray-400">Click any node to see details</p>
            </div>
          )}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-3">Recommended Next</h4>
            {NODES.filter(n => n.status === 'unlocked').slice(0, 3).map(n => (
              <div key={n.id} onClick={() => setSelected(n)} className="flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                <div className="w-2 h-2 rounded-full bg-amber-400"/>
                <span className="text-sm text-gray-700 dark:text-slate-300 font-medium">{n.label}</span>
                <ChevronRight className="w-3 h-3 text-gray-300 ml-auto"/>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ConceptMapTab;
