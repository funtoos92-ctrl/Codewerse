import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star, Code2, ThumbsUp, ThumbsDown, MessageSquare, Award, Search,
  Filter, Plus, ChevronRight, Zap, Trophy, Target, Clock, CheckCircle2,
  Users, Crown, TrendingUp, Flame, X, Send, Loader2, Coins, BookOpen,
  ShieldCheck, Eye, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Editor from '@monaco-editor/react';
import { useAuth } from '../../contexts/AuthContext';
import { communityAPI } from '../../services/api';
import { useTheme } from '../../contexts/ThemeContext';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_REVIEWS = [
  {
    id: 'r1',
    author: 'ByteWizard',
    authorAvatar: 'B',
    authorRank: 'Expert Reviewer',
    title: 'Two Sum Solution – Not sure about optimal approach',
    language: 'javascript',
    tags: ['Arrays', 'Hash Maps', 'Optimization'],
    bounty: 50,
    bountyUnit: 'XP',
    code: `function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
}`,
    description: 'I have a working O(n²) brute force but I suspect there\'s a cleaner O(n) hashmap approach. Would love a review with suggestions on time complexity improvement.',
    reviews: 3,
    upvotes: 12,
    status: 'open',
    createdAt: '2h ago',
    score: null,
  },
  {
    id: 'r2',
    author: 'CodeNinja_X',
    authorAvatar: 'C',
    authorRank: 'Senior Developer',
    title: 'Fibonacci with Memoization – Is my recursion correct?',
    language: 'python',
    tags: ['Recursion', 'DP', 'Memoization'],
    bounty: 100,
    bountyUnit: 'XP',
    code: `def fib(n, memo={}):
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fib(n-1, memo) + fib(n-2, memo)
    return memo[n]`,
    description: 'Using default mutable argument for memo. I\'ve heard this can cause bugs in Python – can someone verify and suggest a safer pattern?',
    reviews: 7,
    upvotes: 24,
    status: 'open',
    createdAt: '5h ago',
    score: null,
  },
  {
    id: 'r3',
    author: 'AlgoPro',
    authorAvatar: 'A',
    authorRank: 'Intermediate',
    title: 'Binary Search Implementation – Edge Case Help',
    language: 'cpp',
    tags: ['Binary Search', 'Edge Cases', 'Sorting'],
    bounty: 75,
    bountyUnit: 'XP',
    code: `int binarySearch(vector<int>& arr, int target) {
    int left = 0, right = arr.size() - 1;
    while (left <= right) {
        int mid = (left + right) / 2;
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
    description: 'Classic implementation but worried about integer overflow in the mid calculation. Also not sure if edge cases for empty array are handled.',
    reviews: 2,
    upvotes: 8,
    status: 'in-review',
    createdAt: '1d ago',
    score: 78,
  },
];

const REVIEWER_LEADERBOARD = [
  { rank: 1, name: 'ReviewKing', reviews: 142, karma: 4820, badge: '👑', rating: 4.9 },
  { rank: 2, name: 'CodeDoctor', reviews: 98, karma: 3240, badge: '⭐', rating: 4.8 },
  { rank: 3, name: 'AlgoGuide', reviews: 87, karma: 2910, badge: '🥉', rating: 4.7 },
  { rank: 4, name: 'You', reviews: 5, karma: 180, badge: '', rating: 4.6, isYou: true },
  { rank: 5, name: 'SyntaxSage', reviews: 71, karma: 2340, badge: '', rating: 4.5 },
];

// ─── Post Review Modal ────────────────────────────────────────────────────────
const PostReviewModal = ({ onClose, onSubmit }) => {
  const [form, setForm] = useState({ title: '', code: '', language: 'javascript', description: '', tags: '', bounty: 25 });
  const [submitting, setSubmitting] = useState(false);
  const { theme } = useTheme();

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.code.trim()) return toast.error('Title and code are required!');
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1000));
    onSubmit(form);
    setSubmitting(false);
    onClose();
    toast.success('Your code has been posted for review! 🎉');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
              <Plus size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="font-black text-slate-800 dark:text-white">Post Code for Review</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Title</label>
            <input
              type="text"
              placeholder="e.g. My Binary Search Implementation – Help Optimize"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Language</label>
              <select
                value={form.language}
                onChange={e => setForm({ ...form, language: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {[
                  'javascript', 'typescript', 'python', 'java', 'cpp', 'csharp', 
                  'go', 'rust', 'php', 'ruby', 'swift', 'kotlin', 'sql', 'r', 
                  'perl', 'haskell', 'scala', 'lua'
                ].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Bounty XP (optional)</label>
              <div className="flex items-center gap-2">
                <Coins size={16} className="text-yellow-500 flex-shrink-0" />
                <input
                  type="number"
                  value={form.bounty}
                  min={0}
                  max={500}
                  onChange={e => setForm({ ...form, bounty: Number(e.target.value) })}
                  className="flex-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <span className="text-xs font-bold text-slate-500">XP</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Your Code</label>
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700" style={{ height: 200 }}>
              <Editor
                height="200px"
                language={form.language}
                value={form.code}
                onChange={v => setForm({ ...form, code: v || '' })}
                theme="vs-dark"
                options={{ minimap: { enabled: false }, fontSize: 13, lineNumbers: 'on', scrollBeyondLastLine: false, padding: { top: 10 } }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">What specifically do you want reviewed?</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what you want feedback on — time complexity, edge cases, readability, etc."
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Tags (comma separated)</label>
            <input
              type="text"
              placeholder="e.g. Arrays, Optimization, Time Complexity"
              value={form.tags}
              onChange={e => setForm({ ...form, tags: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting ? <><Loader2 size={14} className="animate-spin" /> Posting...</> : <><Send size={14} /> Post for Review</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ─── Review Card ──────────────────────────────────────────────────────────────
const ReviewCard = ({ review, onClick, isSelected }) => {
  const langColors = {
    javascript: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    python: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    cpp: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
    java: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  };

  const statusBadge = {
    open: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    'in-review': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    resolved: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400',
  };

  return (
    <motion.div
      whileHover={{ y: -1 }}
      onClick={() => onClick(review)}
      className={`bg-white dark:bg-slate-800 rounded-2xl border p-5 cursor-pointer transition-all ${isSelected ? 'border-indigo-400 dark:border-indigo-600 shadow-lg shadow-indigo-50 dark:shadow-indigo-900/10' : 'border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600'}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-xs font-black flex items-center justify-center flex-shrink-0">
              {review.authorAvatar}
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{review.author}</span>
            <span className="text-[10px] text-slate-400">•</span>
            <span className="text-[10px] text-slate-400">{review.createdAt}</span>
          </div>
          <h3 className="font-bold text-slate-800 dark:text-white text-sm line-clamp-2">{review.title}</h3>
        </div>
        {review.bounty > 0 && (
          <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 px-2 py-1 rounded-lg flex-shrink-0">
            <Coins size={12} className="text-yellow-500" />
            <span className="text-xs font-black text-yellow-600 dark:text-yellow-400">+{review.bounty} XP</span>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{review.description}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${langColors[review.language] || 'bg-slate-100 text-slate-500'}`}>{review.language}</span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge[review.status]}`}>{review.status}</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1"><MessageSquare size={11} /> {review.reviews}</span>
          <span className="flex items-center gap-1"><ThumbsUp size={11} /> {review.upvotes}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mt-3">
        {review.tags.slice(0, 3).map(t => (
          <span key={t} className="text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full">{t}</span>
        ))}
      </div>
    </motion.div>
  );
};

// ─── Review Detail Panel ──────────────────────────────────────────────────────
const ReviewDetail = ({ review, onClose }) => {
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [liked, setLiked] = useState(false);
  const { theme } = useTheme();

  const handleSubmitReview = async () => {
    if (!comment.trim()) return toast.error('Write your review first!');
    setSubmitting(true);
    try {
      await communityAPI.submitReview({ submissionId: review.id, feedback: comment, rating: 5 }).catch(() => {});
    } finally {}
    await new Promise(r => setTimeout(r, 800));
    setSubmitted(true);
    setSubmitting(false);
    toast.success(`Review submitted! You earned +${review.bounty || 25} XP 🎉`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="bg-white dark:bg-slate-800 rounded-2xl border border-indigo-200 dark:border-indigo-800 overflow-hidden shadow-xl flex flex-col"
      style={{ maxHeight: 'calc(100vh - 200px)' }}
    >
      {/* Header */}
      <div className="px-5 py-4 bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-800 flex-shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-xs font-black flex items-center justify-center">
                {review.authorAvatar}
              </div>
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400">{review.author}</span>
              <span className="text-[10px] text-indigo-400 font-medium">({review.authorRank})</span>
            </div>
            <h3 className="font-black text-slate-800 dark:text-white text-sm">{review.title}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors flex-shrink-0">
            <X size={16} />
          </button>
        </div>

        {review.bounty > 0 && (
          <div className="mt-3 flex items-center gap-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-2.5">
            <Coins size={16} className="text-yellow-500" />
            <div>
              <div className="text-xs font-black text-yellow-700 dark:text-yellow-400">Review Bounty: +{review.bounty} XP</div>
              <div className="text-[10px] text-yellow-600 dark:text-yellow-500">Awarded to the best reviewer by the author</div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Description */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">What they need help with</div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{review.description}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {review.tags.map(t => (
              <span key={t} className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold px-2.5 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        </div>

        {/* Code Viewer */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Code2 size={12} /> Code to Review
            <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400`}>{review.language}</span>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
            <Editor
              height="200px"
              language={review.language}
              value={review.code}
              theme="vs-dark"
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 12.5,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                padding: { top: 10 },
              }}
            />
          </div>
        </div>

        {/* Write Review */}
        {!submitted ? (
          <div className="px-5 py-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <MessageSquare size={12} /> Write Your Review
            </div>
            <textarea
              rows={5}
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share specific, constructive feedback:&#10;• Identify potential issues or improvements&#10;• Suggest algorithmic optimizations&#10;• Comment on edge case handling&#10;• Note readability or style suggestions"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all resize-none"
            />

            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={() => setLiked(!liked)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${liked ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'}`}
              >
                <ThumbsUp size={13} /> Helpful submission
              </button>
              <div className="flex-1" />
              <button
                onClick={handleSubmitReview}
                disabled={submitting || !comment.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        ) : (
          <div className="px-5 py-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} className="text-emerald-500" />
            </div>
            <h3 className="font-black text-slate-800 dark:text-white mb-1">Review Submitted!</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">You earned <strong className="text-yellow-500">+{review.bounty || 25} XP</strong> for contributing to the community.</p>
            <p className="text-xs text-slate-400 mt-2">The author will be notified of your feedback.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ─── Main CodeReviewHub ───────────────────────────────────────────────────────
const CodeReviewHub = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [selectedReview, setSelectedReview] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState('browse'); // browse | leaderboard

  const filtered = reviews.filter(r => {
    if (filter !== 'all' && r.status !== filter) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase()) && !r.language.includes(search.toLowerCase())) return false;
    return true;
  });

  const handlePostSubmit = (form) => {
    const newReview = {
      id: `r${Date.now()}`,
      author: user?.name || 'You',
      authorAvatar: user?.name?.charAt(0) || 'Y',
      authorRank: 'Intermediate',
      title: form.title,
      language: form.language,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      bounty: form.bounty,
      bountyUnit: 'XP',
      code: form.code,
      description: form.description,
      reviews: 0,
      upvotes: 0,
      status: 'open',
      createdAt: 'Just now',
      score: null,
    };
    setReviews(prev => [newReview, ...prev]);
    setSelectedReview(newReview);
  };

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Star className="text-white" size={18} />
            </div>
            Peer Code Review
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 ml-12">Post your code for review or earn XP by helping others</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Section toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button onClick={() => setActiveSection('browse')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeSection === 'browse' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400'}`}>
              Browse
            </button>
            <button onClick={() => setActiveSection('leaderboard')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeSection === 'leaderboard' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400'}`}>
              Reviewers
            </button>
          </div>

          <button
            onClick={() => setShowPostModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5 transition-all"
          >
            <Plus size={15} /> Post for Review
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Open Requests', value: reviews.filter(r => r.status === 'open').length, icon: BookOpen, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Total XP Available', value: reviews.reduce((s, r) => s + (r.bounty || 0), 0), icon: Coins, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
          { label: 'Reviews Done (You)', value: 5, icon: ShieldCheck, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
          { label: 'Your Reviewer Rank', value: '#4', icon: Crown, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4 flex items-center gap-3`}>
            <Icon size={20} className={color} />
            <div>
              <div className="text-xl font-black text-slate-800 dark:text-white">{value}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* SECTION: Browse Reviews */}
      {activeSection === 'browse' && (
        <>
          {/* Filter & Search */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search reviews..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {['all', 'open', 'in-review'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all capitalize ${filter === f ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Grid + Detail */}
          <div className={`grid gap-5 ${selectedReview ? 'grid-cols-1 lg:grid-cols-[1fr_420px]' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'}`}>
            <div className={`grid gap-4 ${selectedReview ? 'grid-cols-1' : 'contents'}`}>
              {filtered.length === 0 ? (
                <div className="col-span-full text-center py-16 text-slate-400">
                  <Star size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="font-bold">No reviews match your search</p>
                </div>
              ) : (
                filtered.map(r => (
                  <ReviewCard
                    key={r.id}
                    review={r}
                    isSelected={selectedReview?.id === r.id}
                    onClick={(rv) => setSelectedReview(selectedReview?.id === rv.id ? null : rv)}
                  />
                ))
              )}
            </div>

            <AnimatePresence>
              {selectedReview && (
                <div className="lg:sticky lg:top-4 self-start">
                  <ReviewDetail review={selectedReview} onClose={() => setSelectedReview(null)} />
                </div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* SECTION: Reviewer Leaderboard */}
      {activeSection === 'leaderboard' && (
        <div className="space-y-6">
          {/* Top 3 Podium */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white">
            <h3 className="font-black text-lg text-center mb-6 text-indigo-300 uppercase tracking-wider">Top Reviewers This Month</h3>
            <div className="flex items-end justify-center gap-4">
              {/* 2nd */}
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-slate-400 to-slate-300 flex items-center justify-center text-2xl font-black text-slate-900 mx-auto mb-2">
                  {REVIEWER_LEADERBOARD[1].name.charAt(0)}
                </div>
                <div className="bg-slate-400 text-slate-900 font-black text-sm px-4 py-6 rounded-t-2xl text-center" style={{ minWidth: 80 }}>
                  <div>#2</div>
                  <div className="text-xs mt-1 opacity-80">{REVIEWER_LEADERBOARD[1].name}</div>
                  <div className="text-[10px] mt-1">{REVIEWER_LEADERBOARD[1].karma} karma</div>
                </div>
              </div>
              {/* 1st */}
              <div className="text-center">
                <div className="text-3xl mb-1">👑</div>
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-yellow-400 to-amber-300 flex items-center justify-center text-3xl font-black text-amber-900 mx-auto mb-2">
                  {REVIEWER_LEADERBOARD[0].name.charAt(0)}
                </div>
                <div className="bg-gradient-to-b from-yellow-400 to-amber-400 text-amber-900 font-black text-sm px-6 py-8 rounded-t-2xl" style={{ minWidth: 90 }}>
                  <div>#1</div>
                  <div className="text-xs mt-1">{REVIEWER_LEADERBOARD[0].name}</div>
                  <div className="text-[10px] mt-1">{REVIEWER_LEADERBOARD[0].karma} karma</div>
                </div>
              </div>
              {/* 3rd */}
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-2xl font-black text-amber-900 mx-auto mb-2">
                  {REVIEWER_LEADERBOARD[2].name.charAt(0)}
                </div>
                <div className="bg-amber-500 text-amber-900 font-black text-sm px-4 py-4 rounded-t-2xl" style={{ minWidth: 80 }}>
                  <div>#3</div>
                  <div className="text-xs mt-1 opacity-80">{REVIEWER_LEADERBOARD[2].name}</div>
                  <div className="text-[10px] mt-1">{REVIEWER_LEADERBOARD[2].karma} karma</div>
                </div>
              </div>
            </div>
          </div>

          {/* Full Leaderboard Table */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-2"><Trophy size={16} className="text-yellow-500" /> Reviewer Rankings</h3>
              <span className="text-xs text-slate-400 font-medium">Updated monthly</span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {REVIEWER_LEADERBOARD.map(reviewer => (
                <div
                  key={reviewer.rank}
                  className={`flex items-center gap-4 px-6 py-4 ${reviewer.isYou ? 'bg-indigo-50 dark:bg-indigo-900/20' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'} transition-colors`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 ${reviewer.rank === 1 ? 'bg-yellow-400 text-yellow-900' : reviewer.rank === 2 ? 'bg-slate-300 text-slate-700' : reviewer.rank === 3 ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                    {reviewer.badge || reviewer.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`font-black text-sm ${reviewer.isYou ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-800 dark:text-white'}`}>
                      {reviewer.name}
                      {reviewer.isYou && <span className="ml-2 text-[10px] font-black bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-full">YOU</span>}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{reviewer.reviews} reviews submitted</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-black text-sm text-yellow-500">{reviewer.karma} karma</div>
                    <div className="text-xs text-slate-400">⭐ {reviewer.rating}/5.0</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* How to Climb */}
          <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-6">
            <h3 className="font-black text-indigo-800 dark:text-indigo-300 flex items-center gap-2 mb-4">
              <TrendingUp size={16} /> How to Earn Karma & Climb the Ranks
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: MessageSquare, title: 'Submit Quality Reviews', desc: 'Give specific, actionable feedback on code submissions', xp: '+25 XP' },
                { icon: ThumbsUp, title: 'Get Upvoted', desc: 'When your review is marked helpful by the author', xp: '+10 XP' },
                { icon: Coins, title: 'Win Bounties', desc: 'Best review on a bounty post claims the full reward', xp: '+25-500 XP' },
              ].map(({ icon: Icon, title, desc, xp }) => (
                <div key={title} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-indigo-100 dark:border-indigo-800">
                  <div className="flex items-center justify-between mb-2">
                    <Icon size={18} className="text-indigo-500" />
                    <span className="text-xs font-black text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-0.5 rounded-full">{xp}</span>
                  </div>
                  <div className="font-bold text-slate-800 dark:text-white text-sm mb-1">{title}</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Post Modal */}
      <AnimatePresence>
        {showPostModal && (
          <PostReviewModal onClose={() => setShowPostModal(false)} onSubmit={handlePostSubmit} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CodeReviewHub;
