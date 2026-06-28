import React, { useState } from 'react';
import { MessageSquare, Heart, Bookmark, Share2, ChevronUp, Plus, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const POSTS = [
  {
    id: 1, author: 'alex_codes', avatar: 'A', time: '2 hours ago', problem: 'Two Sum',
    topic: 'Arrays', difficulty: 'Easy', likes: 34, comments: 8, bookmarks: 12,
    approach: '### My Approach\n\nInstead of brute-forcing with O(n²), I used a **hash map** to store complements as I iterate.\n\n**Key Insight:** For each number `x`, if `target - x` is already in the map, we found our pair!\n\n```javascript\nfunction twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map[comp] !== undefined) return [map[comp], i];\n    map[nums[i]] = i;\n  }\n}\n```\n\n**Complexity:** Time O(n), Space O(n). The trick is recognizing this as a lookup problem, not a search problem.',
    eli5: 'Imagine you need to find two friends whose ages add up to 30. Instead of checking every pair, you remember each person\'s age. When you meet someone aged 18, you check if you already met someone aged 12 — and if yes, you\'re done!',
    tags: ['hashmap', 'O(n)', 'complement-trick'],
  },
  {
    id: 2, author: 'priya_dev', avatar: 'P', time: '5 hours ago', problem: 'Reverse Linked List',
    topic: 'Linked List', difficulty: 'Easy', likes: 28, comments: 5, bookmarks: 19,
    approach: '### Iterative Approach\n\nUse three pointers: `prev`, `curr`, and `next`.\n\n```javascript\nfunction reverseList(head) {\n  let prev = null, curr = head;\n  while (curr) {\n    const next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  return prev;\n}\n```\n\n**Time:** O(n) · **Space:** O(1)\n\nThe recursive solution is elegant but uses O(n) stack space — prefer iterative for large lists.',
    eli5: 'Imagine a line of people holding hands. Tell each person to turn around and hold the hand of the person behind them instead of in front. Walk from front to back, and the line is reversed!',
    tags: ['two-pointers', 'in-place', 'iteration'],
  },
];

const DIFFICULTIES = { Easy: 'bg-emerald-100 text-emerald-700', Medium: 'bg-amber-100 text-amber-700', Hard: 'bg-red-100 text-red-700' };

const PostCard = ({ post }) => {
  const [likes, setLikes] = useState(post.likes);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [eli5Mode, setEli5Mode] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');

  const renderMarkdown = (text) => {
    return text
      .replace(/### (.+)/g, '<h3 class="font-black text-gray-900 dark:text-white text-sm mb-2">$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-100 dark:bg-slate-700 px-1 py-0.5 rounded font-mono text-xs">$1</code>')
      .replace(/```[\w]*\n([\s\S]+?)\n```/g, '<pre class="bg-gray-900 text-green-300 font-mono text-xs p-3 rounded-xl overflow-x-auto my-3">$1</pre>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
      <div className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-black flex items-center justify-center">{post.avatar}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-gray-900 dark:text-white text-sm">{post.author}</span>
              <span className="text-xs text-gray-400">solved</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">{post.problem}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${DIFFICULTIES[post.difficulty]}`}>{post.difficulty}</span>
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{post.time} · {post.topic}</div>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <button onClick={() => setEli5Mode(false)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${!eli5Mode ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>📖 Full Breakdown</button>
          <button onClick={() => setEli5Mode(true)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${eli5Mode ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>🧒 ELI5 Mode</button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={eli5Mode ? 'eli5' : 'full'} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
            {eli5Mode ? (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl p-4 text-sm text-amber-900 dark:text-amber-200">
                <p className="font-bold mb-2">🧒 Explain Like I'm 5</p>
                {post.eli5}
              </div>
            ) : (
              <div dangerouslySetInnerHTML={{ __html: renderMarkdown(post.approach) }}/>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-1 mt-3 flex-wrap">
          {post.tags.map(t => <span key={t} className="text-[10px] bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">#{t}</span>)}
        </div>
      </div>

      <div className="px-5 py-3 border-t border-gray-50 dark:border-slate-700 flex items-center gap-4">
        <button onClick={() => { setLiked(l => !l); setLikes(v => liked ? v - 1 : v + 1); }}
          className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}>
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`}/>{likes}
        </button>
        <button onClick={() => setShowComments(s => !s)} className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-indigo-600 transition-colors">
          <MessageSquare className="w-4 h-4"/>{post.comments}
        </button>
        <button onClick={() => setBookmarked(b => !b)} className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${bookmarked ? 'text-amber-500' : 'text-gray-400 hover:text-amber-500'}`}>
          <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`}/>{post.bookmarks + (bookmarked ? 1 : 0)}
        </button>
        <button className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors ml-auto">
          <Share2 className="w-4 h-4"/>Share
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-gray-50 dark:border-slate-700">
            <div className="p-4">
              <div className="flex gap-2">
                <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment..."
                  className="flex-1 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-200" />
                <button className="px-3 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"><Send className="w-3 h-3"/></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SolutionPosts = () => {
  const [posts, setPosts] = useState(POSTS);
  const [composing, setComposing] = useState(false);
  const [newPost, setNewPost] = useState({ problem: '', topic: '', difficulty: 'Easy', approach: '', eli5: '' });

  const publish = () => {
    if (!newPost.problem || !newPost.approach) return;
    setPosts(p => [{ id: Date.now(), author: 'you', avatar: 'Y', time: 'just now', likes: 0, comments: 0, bookmarks: 0, tags: [], ...newPost }, ...p]);
    setComposing(false); setNewPost({ problem: '', topic: '', difficulty: 'Easy', approach: '', eli5: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><MessageSquare className="w-6 h-6 text-indigo-500"/>Solution Posts</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Share your approach. Teach what you know. Learn from others.</p>
        </div>
        <button onClick={() => setComposing(c => !c)} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all ${composing ? 'bg-gray-100 dark:bg-slate-700 text-gray-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
          {composing ? <><X className="w-4 h-4"/>Cancel</> : <><Plus className="w-4 h-4"/>Write Post</>}
        </button>
      </div>

      <AnimatePresence>
        {composing && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-indigo-200 dark:border-indigo-700 p-6 space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white">Share Your Solution</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <input value={newPost.problem} onChange={e => setNewPost(p => ({ ...p, problem: e.target.value }))} placeholder="Problem name"
                className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-200" />
              <input value={newPost.topic} onChange={e => setNewPost(p => ({ ...p, topic: e.target.value }))} placeholder="Topic (e.g. Trees)"
                className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-200" />
              <select value={newPost.difficulty} onChange={e => setNewPost(p => ({ ...p, difficulty: e.target.value }))}
                className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm text-gray-700 dark:text-slate-200">
                {['Easy', 'Medium', 'Hard'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <textarea value={newPost.approach} onChange={e => setNewPost(p => ({ ...p, approach: e.target.value }))} rows={6} placeholder="Explain your approach (supports Markdown)..."
              className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-200 font-mono" />
            <textarea value={newPost.eli5} onChange={e => setNewPost(p => ({ ...p, eli5: e.target.value }))} rows={2} placeholder="ELI5 version — explain like I'm 5 (optional)..."
              className="w-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-400 text-gray-800 dark:text-slate-200" />
            <button onClick={publish} disabled={!newPost.problem || !newPost.approach}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-40 transition-colors flex items-center gap-2">
              <Send className="w-4 h-4"/>Publish Post
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {posts.map(post => <PostCard key={post.id} post={post}/>)}
      </div>
    </div>
  );
};
export default SolutionPosts;
