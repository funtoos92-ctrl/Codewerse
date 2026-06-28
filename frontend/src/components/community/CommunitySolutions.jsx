import React, { useState, useEffect } from 'react';
import { communityAPI } from '../../services/api';
import { ThumbsUp, ThumbsDown, User, MessageSquare, Award, Clock, ChevronDown, ChevronUp, Share2, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CommunitySolutions = ({ challengeId, userScore }) => {
  const [solutions, setSolutions] = useState([]);
  const [communityAverage, setCommunityAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('');
  const [sort, setSort] = useState('votes');

  useEffect(() => {
    fetchSolutions();
  }, [challengeId, sort, filter]);

  const fetchSolutions = async () => {
    setLoading(true);
    try {
      const res = await communityAPI.getSolutions(challengeId, { sort, filter });
      setSolutions(res.data.solutions);
      setCommunityAverage(res.data.communityAverage);
    } catch (err) {
      console.error('Failed to fetch solutions', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (id, type) => {
    try {
      const res = await communityAPI.voteSolution(id, type);
      setSolutions(prev => prev.map(s => s._id === id ? { ...s, voteCount: res.voteCount } : s));
    } catch (err) {
      console.error('Vote failed', err);
    }
  };

  const getPatternBadge = (pattern) => {
    const patterns = {
      optimized: 'bg-emerald-100 text-emerald-700',
      'beginner-friendly': 'bg-blue-100 text-blue-700',
      creative: 'bg-purple-100 text-purple-700',
      robust: 'bg-amber-100 text-amber-700'
    };
    return patterns[pattern] || 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-6">
      {/* Comparison Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
          <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">Your Score</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-indigo-900">{userScore || 0}</span>
            <span className="text-xs font-bold text-indigo-400">/ 100</span>
          </div>
        </div>
        <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100">
          <p className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-1">Community Avg</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-purple-900">{communityAverage}</span>
            <span className="text-xs font-bold text-purple-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {['votes', 'quality', 'newest'].map((s) => (
          <button
            key={s}
            onClick={() => setSort(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize whitespace-nowrap transition-all ${sort === s ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Solutions List */}
      <div className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-2xl" />)}
          </div>
        ) : solutions.length > 0 ? (
          solutions.map((solution) => (
            <motion.div
              key={solution._id}
              layout
              className={`bg-white border rounded-2xl overflow-hidden transition-all ${expandedId === solution._id ? 'border-indigo-200 ring-2 ring-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}
            >
              <div 
                className="p-4 cursor-pointer"
                onClick={() => setExpandedId(expandedId === solution._id ? null : solution._id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-500 overflow-hidden">
                      {solution.userId.profilePicture ? (
                        <img src={solution.userId.profilePicture} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User size={20} />
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{solution.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-500 font-medium">by {solution.visibility === 'anonymous' ? 'Anonymous' : solution.userId.name}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getPatternBadge(solution.solutionPattern)} capitalize`}>
                          {solution.solutionPattern}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-indigo-600">{solution.qualityScore}%</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Quality</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleVote(solution._id, 'up'); }}
                          className="hover:text-indigo-600 transition-colors"
                        >
                          <ThumbsUp size={14} />
                        </button>
                        <span>{solution.voteCount}</span>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleVote(solution._id, 'down'); }}
                          className="hover:text-red-600 transition-colors"
                        >
                          <ThumbsDown size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      <span>{new Date(solution.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-indigo-600">
                    {expandedId === solution._id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    {expandedId === solution._id ? 'Close' : 'View Code'}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {expandedId === solution._id && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden border-t border-slate-100"
                  >
                    <div className="p-4 bg-slate-50">
                      {solution.explanation && (
                        <div className="mb-4">
                          <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2">Explanation</h5>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">{solution.explanation}</p>
                        </div>
                      )}
                      
                      <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2">Code Snippet</h5>
                      <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto">
                        <pre className="text-xs text-indigo-300 font-mono">
                          <code>{solution.code}</code>
                        </pre>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {solution.tags.map(tag => (
                          <span key={tag} className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-600 capitalize">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <button className="w-full mt-4 bg-indigo-600 text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors">
                        <Copy size={14} /> Copy to My Editor
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-10">
            <Share2 className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-400">No solutions shared yet for this challenge.</p>
            <p className="text-xs text-slate-400 mt-1">Be the first to share your approach!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Copy = ({ size, className }) => <Eye size={size} className={className} />;

export default CommunitySolutions;
