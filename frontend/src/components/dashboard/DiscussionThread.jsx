import React, { useState } from 'react';
import { MessageSquare, ThumbsUp, Filter, Search, Code2, ChevronDown, ChevronUp, Send, Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PROBLEMS = [
  { id: 1, title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', totalPosts: 24 },
  { id: 2, title: 'Reverse Linked List', topic: 'Linked List', difficulty: 'Easy', totalPosts: 18 },
  { id: 3, title: 'Merge Intervals', topic: 'Sorting', difficulty: 'Medium', totalPosts: 31 },
  { id: 4, title: 'LRU Cache', topic: 'Design', difficulty: 'Medium', totalPosts: 42 },
  { id: 5, title: 'Word Break', topic: 'DP', difficulty: 'Medium', totalPosts: 27 },
  { id: 6, title: 'N-Queens', topic: 'Backtracking', difficulty: 'Hard', totalPosts: 15 },
];

const DISCUSSION_DATA = {
  1: [
    { id: 1, author: 'alex_c', avatar: 'A', time: '2 hours ago', tag: 'Approach', votes: 28, pinned: true,
      text: 'The key insight is to recognize this as a **complement lookup** problem, not a search problem. For each number x, we need target - x. Store what you\'ve seen so far in a hash map.',
      code: 'function twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (comp in map) return [map[comp], i];\n    map[nums[i]] = i;\n  }\n}',
      replies: [
        { author: 'priya_d', avatar: 'P', text: 'This is exactly the intuition I was missing. Thank you!', votes: 8, time: '1 hour ago' },
        { author: 'raj_m', avatar: 'R', text: 'Could you explain why we check BEFORE inserting into the map?', votes: 4, time: '45 min ago' },
      ]
    },
    { id: 2, author: 'priya_d', avatar: 'P', time: '4 hours ago', tag: 'Clarification', votes: 14, pinned: false,
      text: 'Common mistake: using an array instead of a map for O(n²) lookup. The key to O(n) is that a hash map gives O(1) average-case lookup.',
      code: null,
      replies: []
    },
    { id: 3, author: 'neo_x', avatar: 'N', time: '1 day ago', tag: 'Edge Case', votes: 9, pinned: false,
      text: 'Edge case to consider: what if the same element is used twice? The problem says each element can be used only once, so check that `map[comp] !== i` if comp === nums[i].',
      code: null,
      replies: []
    },
  ],
  3: [
    { id: 1, author: 'sam_b', avatar: 'S', time: '3 hours ago', tag: 'Approach', votes: 35, pinned: true,
      text: 'Sort by start time first. Then iterate: if current.start <= last.end, merge by taking max of ends. Otherwise add as new interval.',
      code: 'function merge(intervals) {\n  intervals.sort((a,b) => a[0]-b[0]);\n  const res = [intervals[0]];\n  for (const [s,e] of intervals.slice(1)) {\n    const last = res[res.length-1];\n    if (s <= last[1]) last[1] = Math.max(last[1], e);\n    else res.push([s,e]);\n  }\n  return res;\n}',
      replies: []
    },
  ],
};

const TAGS = ['All', 'Approach', 'Clarification', 'Edge Case', 'Bug', 'Optimization'];
const DIFF_COLORS = { Easy: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20', Medium: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20', Hard: 'text-red-600 bg-red-50 dark:bg-red-900/20' };

const DiscussionThread = () => {
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [activeTag, setActiveTag] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedPost, setExpandedPost] = useState(null);
  const [voted, setVoted] = useState({});
  const [newPost, setNewPost] = useState('');
  const [newTag, setNewTag] = useState('Approach');
  const [newCode, setNewCode] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [posts, setPosts] = useState(DISCUSSION_DATA);

  const addPost = () => {
    if (!newPost.trim()) return;
    const post = { id: Date.now(), author: 'you', avatar: 'Y', time: 'just now', tag: newTag, votes: 0, pinned: false, text: newPost, code: newCode || null, replies: [] };
    setPosts(p => ({ ...p, [selectedProblem.id]: [post, ...(p[selectedProblem.id] || [])] }));
    setNewPost(''); setNewCode(''); setShowCodeInput(false);
  };

  const threadPosts = posts[selectedProblem?.id] || [];
  const filtered = threadPosts.filter(p => activeTag === 'All' || p.tag === activeTag);
  const problemList = PROBLEMS.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) || p.topic.toLowerCase().includes(search.toLowerCase()));

  if (!selectedProblem) return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><MessageSquare className="w-6 h-6 text-blue-500"/>Discussion Threads</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Per-problem community discussions. Learn from how others approached the same problem.</p>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search problems..." className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-slate-200"/>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {problemList.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            onClick={() => setSelectedProblem(p)} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 cursor-pointer hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg transition-all group">
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${DIFF_COLORS[p.difficulty]}`}>{p.difficulty}</span>
              <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 px-2 py-0.5 rounded-full">{p.topic}</span>
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{p.title}</h3>
            <div className="flex items-center gap-1.5 mt-3 text-xs text-gray-400"><MessageSquare className="w-3 h-3"/>{p.totalPosts} discussions</div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => { setSelectedProblem(null); setActiveTag('All'); }} className="px-3 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 transition-colors">← Problems</button>
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">{selectedProblem.title}</h2>
          <div className="flex items-center gap-2 mt-0.5"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${DIFF_COLORS[selectedProblem.difficulty]}`}>{selectedProblem.difficulty}</span><span className="text-xs text-gray-400">{selectedProblem.topic}</span></div>
        </div>
      </div>

      {/* New post */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-sm">Y</div>
          <select value={newTag} onChange={e => setNewTag(e.target.value)} className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-2 py-1 text-xs font-bold text-gray-700 dark:text-slate-200">
            {TAGS.filter(t => t !== 'All').map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <textarea value={newPost} onChange={e => setNewPost(e.target.value)} rows={3} placeholder="Share your approach, ask a question, or point out an edge case..."
          className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-slate-200 mb-3"/>
        {showCodeInput && (
          <textarea value={newCode} onChange={e => setNewCode(e.target.value)} rows={5} placeholder="// Optional: paste your code snippet"
            className="w-full bg-gray-900 text-green-300 font-mono text-xs p-3 rounded-xl resize-none focus:outline-none border border-gray-700 mb-3"/>
        )}
        <div className="flex items-center gap-2">
          <button onClick={() => setShowCodeInput(s => !s)} className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-600 transition-colors px-2 py-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"><Code2 className="w-3 h-3"/>{showCodeInput ? 'Remove code' : 'Add code'}</button>
          <button onClick={addPost} disabled={!newPost.trim()} className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-40 transition-colors"><Send className="w-3 h-3"/>Post</button>
        </div>
      </div>

      {/* Filter tags */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TAGS.map(t => <button key={t} onClick={() => setActiveTag(t)} className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${activeTag === t ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{t}</button>)}
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {filtered.map((post, i) => (
          <motion.div key={post.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className={`bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden ${post.pinned ? 'border-blue-200 dark:border-blue-800' : 'border-gray-100 dark:border-slate-700'}`}>
            {post.pinned && <div className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1">📌 Pinned</div>}
            <div className="p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-black flex items-center justify-center flex-shrink-0">{post.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-900 dark:text-white text-sm">{post.author}</span>
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full font-bold">{post.tag}</span>
                    <span className="text-xs text-gray-400">{post.time}</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-slate-300 mt-1 leading-relaxed">{post.text}</p>
                  {post.code && <pre className="bg-gray-900 text-green-300 font-mono text-xs p-3 rounded-xl mt-3 overflow-x-auto">{post.code}</pre>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setVoted(v => ({ ...v, [post.id]: !v[post.id] }))}
                  className={`flex items-center gap-1 text-xs font-bold transition-colors ${voted[post.id] ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'}`}>
                  <ThumbsUp className={`w-3.5 h-3.5 ${voted[post.id] ? 'fill-current' : ''}`}/>{post.votes + (voted[post.id] ? 1 : 0)}
                </button>
                <button onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-600 transition-colors">
                  <MessageSquare className="w-3.5 h-3.5"/>{post.replies.length} replies
                  {post.replies.length > 0 && (expandedPost === post.id ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>)}
                </button>
              </div>
              <AnimatePresence>
                {expandedPost === post.id && post.replies.length > 0 && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mt-3 ml-8 space-y-3 pt-3 border-t border-gray-50 dark:border-slate-700">
                      {post.replies.map((r, j) => (
                        <div key={j} className="flex items-start gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-pink-400 to-rose-400 text-white font-black flex items-center justify-center text-xs flex-shrink-0">{r.avatar}</div>
                          <div className="flex-1 bg-gray-50 dark:bg-slate-700 rounded-xl p-3">
                            <div className="flex items-center gap-2 mb-1"><span className="text-xs font-bold text-gray-700 dark:text-slate-200">{r.author}</span><span className="text-xs text-gray-400">{r.time}</span></div>
                            <p className="text-xs text-gray-600 dark:text-slate-300">{r.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400"><MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40"/><p>No discussions yet for this filter. Be the first to post!</p></div>
        )}
      </div>
    </div>
  );
};
export default DiscussionThread;
