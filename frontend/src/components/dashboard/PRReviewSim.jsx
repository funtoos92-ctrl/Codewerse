import React, { useState } from 'react';
import { GitPullRequest, MessageSquare, Star, CheckCircle, AlertTriangle, Info, Send, ThumbsUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DIFF = [
  { line: 1, type: 'context', code: 'function processUserData(users) {' },
  { line: 2, type: 'removed', code: '  const result = [];' },
  { line: 3, type: 'added', code: '  const result = new Map();' },
  { line: 4, type: 'context', code: '  for (let i = 0; i < users.length; i++) {' },
  { line: 5, type: 'removed', code: '    const user = users[i];' },
  { line: 6, type: 'added', code: '    const user = users[i]; // TODO: Add null check' },
  { line: 7, type: 'context', code: '    if (user.active) {' },
  { line: 8, type: 'removed', code: '      result.push({ id: user.id, name: user.name });' },
  { line: 9, type: 'added', code: '      result.set(user.id, { name: user.name, email: user.email });' },
  { line: 10, type: 'context', code: '    }' },
  { line: 11, type: 'context', code: '  }' },
  { line: 12, type: 'removed', code: '  return result;' },
  { line: 13, type: 'added', code: '  return [...result.values()];' },
  { line: 14, type: 'context', code: '}' },
];

const SAMPLE_ISSUES = [
  { id: 1, line: 6, severity: 'warning', text: 'Missing null check: user could be null/undefined causing runtime error.', category: 'Safety' },
  { id: 2, line: 4, severity: 'info', text: 'Consider using for...of instead of index-based loop for cleaner code.', category: 'Readability' },
  { id: 3, line: 13, severity: 'info', text: 'Spreading Map values is correct, but document why Map is preferred over Array here.', category: 'Documentation' },
];

const MODEL_REVIEW = [
  { id: 'a', reviewer: 'Senior Engineer', score: 88, comments: ['Good switch to Map for O(1) lookup', 'The TODO comment on line 6 is a red flag — fix before merge', 'Consider adding JSDoc comments'], approved: false },
];

const SEV_STYLES = {
  warning: { icon: AlertTriangle, cls: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' },
  error: { icon: AlertTriangle, cls: 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' },
  info: { icon: Info, cls: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' },
};

const PRReviewSim = () => {
  const [comments, setComments] = useState([]);
  const [activeComment, setActiveComment] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);

  const addComment = (lineNum) => {
    if (!commentText.trim()) return;
    setComments(c => [...c, { id: Date.now(), line: lineNum, text: commentText, type: 'review' }]);
    setCommentText(''); setActiveComment(null);
  };

  const handleSubmitReview = () => {
    const found = SAMPLE_ISSUES.filter(issue => comments.some(c => c.text.toLowerCase().includes(issue.category.toLowerCase()) || c.line === issue.line));
    const s = Math.round((found.length / SAMPLE_ISSUES.length) * 100);
    setScore(s); setSubmitted(true);
  };

  const lineComments = (ln) => comments.filter(c => c.line === ln);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><GitPullRequest className="w-6 h-6 text-purple-500"/>PR Review Simulator</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Review code diffs like a senior engineer. Find issues, write comments, earn a review score.</p>
        </div>
        {!submitted && (
          <button onClick={handleSubmitReview} className="px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-bold hover:bg-purple-700 transition-colors flex items-center gap-2">
            <Send className="w-4 h-4"/>Submit Review ({comments.length} comment{comments.length !== 1 ? 's' : ''})
          </button>
        )}
      </div>

      {/* PR Header */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-sm font-black text-purple-700 dark:text-purple-400">D</div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">Refactor: Use Map instead of Array for user lookup</h3>
            <p className="text-xs text-gray-400">dev_raj opened this PR · 2 files changed · +8 −4</p>
          </div>
          <span className="ml-auto px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-full">Open</span>
        </div>
        <p className="text-sm text-gray-600 dark:text-slate-300 bg-gray-50 dark:bg-slate-700 p-3 rounded-xl">
          Switched from Array to Map for O(1) user lookup by ID. Also added email to the returned object per new API requirements.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Diff */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 dark:bg-slate-700 border-b border-gray-100 dark:border-slate-600 flex items-center gap-2">
            <span className="text-xs font-mono text-gray-500 dark:text-slate-400">utils/processUserData.js</span>
            <span className="ml-auto text-xs text-emerald-600 font-bold">+8</span>
            <span className="text-xs text-red-500 font-bold">−4</span>
          </div>
          <div className="font-mono text-xs">
            {DIFF.map((row, i) => {
              const lc = lineComments(row.line);
              const bg = row.type === 'added' ? 'bg-emerald-50 dark:bg-emerald-900/10' : row.type === 'removed' ? 'bg-red-50 dark:bg-red-900/10' : '';
              const prefix = row.type === 'added' ? '+' : row.type === 'removed' ? '−' : ' ';
              const prefixColor = row.type === 'added' ? 'text-emerald-600' : row.type === 'removed' ? 'text-red-500' : 'text-gray-400';
              return (
                <div key={i}>
                  <div className={`flex items-center gap-2 px-3 py-1 group cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/10 ${bg}`}
                    onClick={() => setActiveComment(activeComment === row.line ? null : row.line)}>
                    <span className="w-6 text-right text-gray-400 select-none">{row.line}</span>
                    <span className={`${prefixColor} w-3 flex-shrink-0`}>{prefix}</span>
                    <span className={`${row.type === 'added' ? 'text-emerald-800 dark:text-emerald-300' : row.type === 'removed' ? 'text-red-700 dark:text-red-300 line-through opacity-70' : 'text-gray-700 dark:text-slate-300'}`}>{row.code}</span>
                    <MessageSquare className="w-3 h-3 text-blue-400 opacity-0 group-hover:opacity-100 ml-auto flex-shrink-0"/>
                    {lc.length > 0 && <span className="text-[10px] bg-blue-100 dark:bg-blue-900/30 text-blue-700 px-1.5 rounded-full font-bold ml-1">{lc.length}</span>}
                  </div>
                  <AnimatePresence>
                    {activeComment === row.line && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="bg-blue-50 dark:bg-blue-900/20 border-y border-blue-200 dark:border-blue-800 px-4 py-3">
                          <textarea value={commentText} onChange={e => setCommentText(e.target.value)} rows={2} placeholder="Write a review comment..."
                            className="w-full bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 rounded-lg px-3 py-2 text-xs text-gray-700 dark:text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 mb-2" />
                          <div className="flex gap-2">
                            <button onClick={() => addComment(row.line)} disabled={!commentText.trim()} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-40">Add Comment</button>
                            <button onClick={() => { setActiveComment(null); setCommentText(''); }} className="px-3 py-1.5 text-gray-500 hover:text-gray-700 text-xs">Cancel</button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                    {lc.map(c => (
                      <div key={c.id} className="bg-blue-50 dark:bg-blue-900/10 border-b border-blue-100 dark:border-blue-800 px-10 py-2">
                        <p className="text-xs text-blue-800 dark:text-blue-300">💬 {c.text}</p>
                      </div>
                    ))}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {submitted && score !== null && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl p-5 border ${score >= 70 ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'}`}>
              <div className="text-3xl mb-2">{score >= 80 ? '🏆' : score >= 60 ? '⭐' : '📖'}</div>
              <h3 className={`font-black text-lg ${score >= 70 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>Review Score: {score}%</h3>
              <p className="text-xs text-gray-500 mt-1">You found {Math.round(score / 100 * SAMPLE_ISSUES.length)}/{SAMPLE_ISSUES.length} key issues</p>
              <div className="w-full h-2 bg-white dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
                <div className={`h-full rounded-full ${score >= 70 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${score}%` }}/>
              </div>
            </motion.div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm">🔍 Issues to Find ({SAMPLE_ISSUES.length})</h4>
            <div className="space-y-2">
              {SAMPLE_ISSUES.map(issue => {
                const found = submitted && comments.some(c => c.line === issue.line || c.text.toLowerCase().includes(issue.category.toLowerCase()));
                const S = SEV_STYLES[issue.severity];
                return (
                  <div key={issue.id} className={`flex items-start gap-2 p-3 rounded-xl border text-xs ${submitted ? found ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200' : S.cls : 'bg-gray-50 dark:bg-slate-700 border-gray-100 dark:border-slate-600'}`}>
                    {submitted ? (found ? <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0"/> : <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0"/>) : <div className="w-4 h-4 bg-gray-200 dark:bg-slate-600 rounded-full flex-shrink-0"/>}
                    <div>
                      <span className="font-bold text-gray-600 dark:text-slate-300">Line {issue.line} · {issue.category}</span>
                      {submitted && <p className="text-gray-500 mt-0.5">{issue.text}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-2"><ThumbsUp className="w-4 h-4"/>Senior Review</h4>
            {MODEL_REVIEW.map(r => (
              <div key={r.id} className="text-xs text-gray-600 dark:text-slate-300 space-y-2">
                {r.comments.map((c, i) => <div key={i} className="flex items-start gap-1.5"><span className="text-gray-400">•</span><span>{c}</span></div>)}
                <div className={`mt-3 px-2 py-1 rounded-lg inline-flex items-center gap-1 font-bold ${r.approved ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {r.approved ? <CheckCircle className="w-3 h-3"/> : <AlertTriangle className="w-3 h-3"/>}
                  {r.approved ? 'Approved' : 'Changes Requested'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default PRReviewSim;
