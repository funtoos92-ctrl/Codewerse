import React, { useState, useEffect } from 'react';
import { communityAPI } from '../../services/api';
import { MessageSquare, Trash2, ExternalLink, ThumbsUp, Calendar, Tag, ArrowLeft, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const SolutionsTab = ({ onBack }) => {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMySolutions();
  }, []);

  const fetchMySolutions = async () => {
    try {
      setLoading(true);
      const res = await communityAPI.getMySolutions();
      setSolutions(res.solutions || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load your solutions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this solution from the community?')) return;
    try {
      setSolutions(prev => prev.filter(s => s._id !== id));
      toast.success('Solution removed');
    } catch (err) {
      toast.error('Failed to delete solution');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading your community posts...</div>;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm gap-4">
        <div className="flex items-center gap-4">
           {/* Navigation back to overview button */}
           <button 
             onClick={() => onBack?.()} 
             className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors group"
             title="Back to Dashboard"
           >
             <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" />
           </button>
           <div>
             <h2 className="text-xl font-black text-gray-900 dark:text-white">Community Posts</h2>
             <p className="text-sm text-gray-500 dark:text-slate-400">Manage the solutions you've shared with others.</p>
           </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/editor')}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95"
          >
            <Plus size={18} /> Publish New Post
          </button>
          <div className="bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-xl text-indigo-600 dark:text-indigo-400 font-bold text-sm">
            {solutions.length} Posts
          </div>
        </div>
      </div>

      {solutions.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-20 text-center border-2 border-dashed border-gray-100 dark:border-slate-700">
           <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
           <h3 className="text-lg font-bold text-gray-900 dark:text-white">No community posts yet</h3>
           <p className="text-slate-500 max-w-xs mx-auto mb-6">Share a high-scoring solution from the editor to start contributing!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
          {solutions.map(sol => (
            <div key={sol._id} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm hover:border-indigo-500 transition-all flex flex-col h-full group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                   <span className="bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase px-2 py-1 rounded-md border border-indigo-100 dark:border-indigo-800">
                      {sol.language}
                   </span>
                   <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Calendar size={12} /> {new Date(sol.createdAt).toLocaleDateString()}</span>
                </div>
                <button 
                  onClick={() => handleDelete(sol._id)}
                  className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 leading-tight">{sol.title}</h3>
              <p className="text-sm text-gray-500 dark:text-slate-400 line-clamp-3 mb-6 flex-1">{sol.explanation || 'No explanation provided.'}</p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-slate-700 mt-auto">
                 <div className="flex items-center gap-4 text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                       <ThumbsUp size={14} /> {sol.voteCount || 0}
                    </span>
                    <span className="text-slate-400">{sol.solutionPattern}</span>
                 </div>
                 <button className="flex items-center gap-1 text-xs font-black text-indigo-600 dark:text-indigo-400 group-hover:underline">
                    View Post <ExternalLink size={12} />
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SolutionsTab;
