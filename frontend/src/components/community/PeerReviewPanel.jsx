import React, { useState } from 'react';
import { communityAPI } from '../../services/api';
import { MessageSquare, Star, ThumbsUp, UserCheck, AlertCircle, Send, CheckCircle2, ChevronRight, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';

const PeerReviewPanel = ({ submissionId, code }) => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('submit'); // 'submit' or 'browse'
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmitReview = async () => {
    if (rating === 0 || !feedback) return;
    setSubmitting(true);
    try {
      await communityAPI.submitReview({
        submissionId,
        rating,
        overallFeedback: feedback,
        comments: [] // Can be extended with line comments
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Review submission failed', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'} p-1 rounded-xl flex border`}>
        <button
          onClick={() => setActiveTab('submit')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'submit' ? (theme === 'dark' ? 'bg-slate-800 text-indigo-400 shadow-lg' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-500 hover:text-slate-400'}`}
        >
          Request Review
        </button>
        <button
          onClick={() => setActiveTab('browse')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'browse' ? (theme === 'dark' ? 'bg-slate-800 text-indigo-400 shadow-lg' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-500 hover:text-slate-400'}`}
        >
          Expert Review
        </button>
      </div>

      {activeTab === 'submit' ? (
        <div className="space-y-4">
          <div className={`${theme === 'dark' ? 'bg-indigo-900/20 border-indigo-800/30' : 'bg-indigo-50 border-indigo-100'} rounded-2xl p-5 border`}>
            <h4 className={`text-sm font-bold flex items-center gap-2 mb-2 ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-900'}`}>
              <UserCheck size={18} className="text-indigo-500" />
              Get Collaborative Feedback
            </h4>
            <p className={`text-xs leading-relaxed mb-4 ${theme === 'dark' ? 'text-indigo-300/70' : 'text-indigo-800/80'}`}>
              Submit your code to the community review queue. Reviewers earn **Karma Points** for helpful feedback.
            </p>
            
            <button className="w-full bg-indigo-600 text-white text-xs font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all hover:-translate-y-0.5">
              <Send size={14} /> Submit for Community Review
            </button>
          </div>

          <div className="relative">
            <div className={`absolute inset-x-0 top-1/2 h-px ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
            <span className={`relative px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest left-1/2 -translate-x-1/2 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>Or Rate Others</span>
          </div>

          <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700 shadow-2xl' : 'bg-white border-slate-200'} rounded-2xl p-5 border`}>
             <div className="flex items-center gap-1 mb-4">
               {[1, 2, 3, 4, 5].map(star => (
                 <button
                   key={star}
                   onClick={() => setRating(star)}
                   className={`transition-colors ${rating >= star ? 'text-amber-400' : 'text-slate-200'}`}
                 >
                   <Star size={24} fill={rating >= star ? 'currentColor' : 'none'} />
                 </button>
               ))}
               <span className="ml-2 text-xs font-black text-slate-400">{rating}/5</span>
             </div>

             <textarea
               value={feedback}
               onChange={(e) => setFeedback(e.target.value)}
               placeholder="Provide constructive feedback on readability, performance, or logic..."
               className={`w-full h-32 rounded-xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder:text-slate-500 transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
             ></textarea>

             <button
                onClick={handleSubmitReview}
                disabled={submitting || rating === 0 || !feedback}
                className="w-full mt-4 bg-slate-900 text-white text-xs font-bold py-3 rounded-xl disabled:opacity-50 flex items-center justify-center gap-2 hover:bg-black transition-all"
             >
                {submitting ? 'Submitting...' : success ? <><CheckCircle2 size={16} className="text-emerald-400" /> Review Posted!</> : 'Post Review & Earn Karma'}
             </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
           <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-xl">
             <div className="flex items-center gap-2 mb-2">
                <Award size={20} />
                <h4 className="font-bold">Expert Priority Review</h4>
             </div>
             <p className="text-xs text-amber-50/90 leading-relaxed mb-4">
               Get a line-by-line review from a community **Mentor**. Guaranteed response within 12 hours.
             </p>
             <div className="flex items-center justify-between bg-white/10 rounded-xl p-3 border border-white/20">
                <span className="text-xs font-bold">Cost</span>
                <span className="text-sm font-black">250 Karma</span>
             </div>
             <button className="w-full mt-4 bg-white text-orange-600 text-xs font-black py-3 rounded-xl hover:bg-amber-50 transition-colors shadow-lg">
                Request Expert Review
             </button>
           </div>

           <div className="mt-6">
              <h5 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">Queued for Review</h5>
              {[1, 2].map(i => (
                <div key={i} className={`flex items-center gap-4 p-4 rounded-2xl mb-3 border transition-all group ${theme === 'dark' ? 'bg-slate-900/40 border-slate-700 hover:border-indigo-500/50' : 'bg-white border-slate-200 hover:border-indigo-200'}`}>
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${theme === 'dark' ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'}`}>
                     JS
                   </div>
                   <div className="flex-1">
                      <h6 className={`text-sm font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-800'}`}>Array Manipulation Solution</h6>
                      <p className="text-[10px] text-slate-500 font-medium italic">Submitted 4h ago</p>
                   </div>
                   <ChevronRight size={18} className="text-slate-500 group-hover:text-indigo-500 transition-colors" />
                </div>
              ))}
           </div>
        </div>
      )}
    </div>
  );
};

export default PeerReviewPanel;
