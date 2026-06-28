import React, { useState } from 'react';
import { 
  Heart, MessageSquare, Share2, Award, 
  Code2, Terminal, Rocket, Github, Star,
  Search, Filter, Plus, Send, Image as ImageIcon,
  Zap, ChevronRight, User, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const MOCK_MESSAGES = [
  {
    id: 1,
    author: 'DevNinja_99',
    role: 'Senior Backend Engineer',
    avatar: 'D',
    color: '#6366f1',
    content: "Just shipped a major refactor of the notification service using Redis Streams. DevScore jumped from 78 to 92! Check out the clean architecture 🚀",
    code: `// Redis Stream implementation
async function publishNotification(userId, data) {
  const streamKey = \`stream:notifications:\${userId}\`;
  return await redis.xadd(streamKey, '*', 'data', JSON.stringify(data));
}`,
    language: 'javascript',
    likes: 42,
    comments: 12,
    time: '2h ago',
    type: 'ship'
  },
  {
    id: 2,
    author: 'CoderSarah',
    role: 'Full Stack Dev',
    avatar: 'S',
    color: '#10b981',
    content: "Hit a 30-day coding streak on CodeMentor! Today's challenge was a beast but the AI feedback helped me realize I was overcomplicating the Big O complexity.",
    likes: 128,
    comments: 24,
    time: '5h ago',
    type: 'achievement',
    badge: '🔥 30 Day Streak'
  },
  {
    id: 3,
    author: 'AlgoProphet',
    role: 'Algorithms Expert',
    avatar: 'A',
    color: '#f59e0b',
    content: "A better way to implement LRU cache in Python using collections.OrderedDict. Thoughts on this approach vs manually managing a Doubly Linked List?",
    code: `from collections import OrderedDict
class LRUCache(OrderedDict):
    def __init__(self, capacity):
        self.capacity = capacity
    def get(self, key):
        if key not in self: return -1
        self.move_to_end(key)
        return self[key]`,
    language: 'python',
    likes: 85,
    comments: 32,
    time: '8h ago',
    type: 'help'
  }
];

const DevLog = () => {
  const [posts, setPosts] = useState(MOCK_MESSAGES);
  const [newPost, setNewPost] = useState('');
  const [activeTab, setActiveTab] = useState('feed'); // feed | trending | ships

  const handleLike = (id) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, likes: p.likes + 1, liked: true } : p));
  };

  const handePublish = () => {
    if (!newPost.trim()) return;
    const post = {
      id: Date.now(),
      author: 'You',
      role: 'CodeMentor User',
      avatar: 'Y',
      color: '#4f46e5',
      content: newPost,
      likes: 0,
      comments: 0,
      time: 'Just now',
      type: 'ship'
    };
    setPosts([post, ...posts]);
    setNewPost('');
    toast.success('Your status has been updated!', {
      icon: '🚀',
      style: { borderRadius: '15px', background: '#333', color: '#fff' }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Create Post */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
         <div className="p-5 flex gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-black text-white shadow-lg flex-shrink-0">
               Y
            </div>
            <div className="flex-1">
               <textarea 
                value={newPost}
                onChange={e => setNewPost(e.target.value)}
                placeholder="What did you ship today? Share a win, snippet, or achievement..."
                className="w-full bg-transparent border-none focus:ring-0 text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 resize-none py-2 text-lg font-medium"
                rows={2}
               />
               <div className="flex items-center justify-between mt-2 pt-3 border-t border-slate-50 dark:border-slate-700/50">
                  <div className="flex items-center gap-1">
                     <button className="p-2.5 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-all flex items-center gap-2 text-xs font-black">
                        <ImageIcon size={18} />
                        Image
                     </button>
                     <button className="p-2.5 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-all flex items-center gap-2 text-xs font-black">
                        <Code2 size={18} />
                        Snippet
                     </button>
                     <button className="p-2.5 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-all flex items-center gap-2 text-xs font-black">
                        <Rocket size={18} />
                        Ship
                     </button>
                  </div>
                  <button 
                    onClick={handePublish}
                    disabled={!newPost.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-black text-sm shadow-lg shadow-indigo-500/20 transition-all"
                  >
                     Ship it
                  </button>
               </div>
            </div>
         </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between">
         <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl w-fit">
            {[
              { id: 'feed', label: 'Tech Feed', icon: Rocket },
              { id: 'trending', label: 'Trending', icon: Zap },
              { id: 'ships', label: 'Just Shipped', icon: Award }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-black transition-all ${activeTab === tab.id ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-md' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
              >
                <tab.icon size={14} className={activeTab === tab.id ? 'text-indigo-500' : ''} />
                {tab.label}
              </button>
            ))}
         </div>
         <div className="hidden sm:flex items-center gap-2 text-xs font-black text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            4,821 Devs Online
         </div>
      </div>

      {/* Feed */}
      <div className="space-y-6">
         <AnimatePresence>
            {posts.map((post, i) => (
              <motion.div 
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden"
              >
                 <div className="p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                       <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-lg font-black text-white shadow-lg" style={{ backgroundColor: post.color }}>
                             {post.avatar}
                          </div>
                          <div>
                             <h4 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                                {post.author}
                                {post.type === 'achievement' && <Star size={12} className="text-yellow-500 fill-yellow-500" />}
                                {post.type === 'ship' && <Award size={12} className="text-indigo-500" />}
                             </h4>
                             <p className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest">{post.role}</p>
                          </div>
                       </div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 dark:bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-100 dark:border-slate-800/60">
                          {post.time}
                       </div>
                    </div>

                    {/* Content */}
                    <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-6 font-medium">
                       {post.content}
                    </p>

                    {/* Achievement Badge */}
                    {post.badge && (
                      <div className="mb-6 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-2xl p-4 flex items-center gap-3">
                         <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center text-2xl">
                            🔥
                         </div>
                         <div>
                            <div className="text-[10px] font-black text-yellow-600 dark:text-yellow-500 uppercase tracking-widest">New Achievement Unlocked</div>
                            <div className="text-sm font-black text-slate-800 dark:text-white">{post.badge}</div>
                         </div>
                      </div>
                    )}

                    {/* Code Section */}
                    {post.code && (
                       <div className="mb-6 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 shadow-inner">
                          <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Terminal size={12} />
                                {post.language} snippet
                             </span>
                             <button className="text-[10px] font-black text-indigo-500 hover:underline">Copy Code</button>
                          </div>
                          <pre className="p-5 bg-slate-900 text-indigo-300 text-xs font-mono overflow-x-auto">
                             <code>{post.code}</code>
                          </pre>
                       </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-6 pt-5 border-t border-slate-50 dark:border-slate-700/50">
                       <button 
                        onClick={() => handleLike(post.id)}
                        className={`flex items-center gap-2 text-xs font-black transition-all ${post.liked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
                       >
                          <Heart size={18} className={post.liked ? 'fill-current' : ''} />
                          {post.likes}
                       </button>
                       <button className="flex items-center gap-2 text-xs font-black text-slate-400 hover:text-indigo-500 transition-all">
                          <MessageSquare size={18} />
                          {post.comments}
                       </button>
                       <button className="flex items-center gap-2 text-xs font-black text-slate-400 hover:text-indigo-500 transition-all">
                          <Share2 size={18} />
                          Share
                       </button>
                       <div className="flex-1" />
                       <button className="text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                          <ExternalLink size={18} />
                       </button>
                    </div>
                 </div>
              </motion.div>
            ))}
         </AnimatePresence>

         {/* Load More */}
         <button className="w-full py-4 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 hover:text-indigo-500 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all text-sm font-black flex items-center justify-center gap-2">
            <Rocket size={16} />
            Load More Stories
         </button>
      </div>
    </div>
  );
};

export default DevLog;
