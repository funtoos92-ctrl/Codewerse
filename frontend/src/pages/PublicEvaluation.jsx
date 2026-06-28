import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { submissionAPI } from '../services/api';
import Editor from '@monaco-editor/react';
import { 
  Trophy, Target, Zap, ShieldCheck, 
  ChevronLeft, Award, Github, ExternalLink
} from 'lucide-react';
import ScoreBadge from '../components/dashboard/ScoreBadge';

const PublicEvaluation = () => {
  const { hash } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const res = await submissionAPI.getPublicSubmission(hash);
        setData(res.data.submission);
      } catch (err) {
        setError('This evaluation no longer exists or is private.');
      } finally {
        setLoading(false);
      }
    };
    fetchPublicData();
  }, [hash]);

  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-400 font-bold">Loading brilliant evaluation...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="bg-slate-800 border border-slate-700 p-10 rounded-3xl max-w-md text-center shadow-2xl">
        <div className="w-20 h-20 bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <ChevronLeft size={48} />
        </div>
        <h2 className="text-2xl font-black text-white mb-2">Evaluation Not Found</h2>
        <p className="text-slate-400 mb-8">{error}</p>
        <button onClick={() => navigate('/')} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold">
          Go to Home
        </button>
      </div>
    </div>
  );

  const { submission } = data;
  const { aiEvaluation, devScore } = submission;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                < Award className="text-white" size={24} />
             </div>
             <div>
                <span className="text-lg font-black text-white tracking-tight">CodeMentor</span>
                <span className="text-[10px] block text-indigo-400 font-bold uppercase tracking-widest -mt-1">Public Result</span>
             </div>
          </div>
          <button onClick={() => navigate('/register')} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl text-sm font-black transition-all shadow-lg shadow-indigo-600/20">
             Try CodeMentor Free
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left: Code Display */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-slate-800 rounded-3xl overflow-hidden border border-slate-700 shadow-2xl">
              <div className="bg-slate-700/50 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                   </div>
                   <span className="ml-4 text-xs font-black text-slate-400 uppercase tracking-widest">{submission.language} Solution</span>
                </div>
              </div>
              <div className="h-[600px]">
                <Editor 
                  height="100%"
                  language={submission.language}
                  value={submission.code}
                  theme="vs-dark"
                  options={{ readOnly: true, fontSize: 14, minimap: { enabled: false } }}
                />
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-8 backdrop-blur-sm">
               <h3 className="text-lg font-black text-white mb-6 underline underline-offset-8 decoration-indigo-500">Developer Profile</h3>
               <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-slate-700 overflow-hidden ring-4 ring-indigo-500/20">
                     {submission.userId.profilePicture ? <img src={submission.userId.profilePicture} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl font-black text-slate-500">{submission.userId.name[0]}</div>}
                  </div>
                  <div>
                     <h4 className="text-2xl font-black text-white">{submission.userId.name}</h4>
                     <p className="text-slate-400 font-medium italic">Shared on {new Date(submission.submittedAt).toLocaleDateString()}</p>
                  </div>
               </div>
            </div>
          </div>

          {/* Right: Scores & Analysis */}
          <div className="space-y-8">
            <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-center shadow-[0_20px_50px_rgba(79,70,229,0.3)] relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-20">
                  <Trophy size={80} />
               </div>
               <p className="text-white/70 text-sm font-black uppercase tracking-widest mb-4">Overall Grade</p>
               <h2 className="text-8xl font-black text-white mb-4">{devScore.overall}</h2>
               <div className="inline-flex bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-white font-bold text-sm">
                  {devScore.overall >= 80 ? 'Elite Performance' : devScore.overall >= 60 ? 'Strong Candidate' : 'Growing Developer'}
               </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 shadow-xl">
               <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8">Technical Breakdown</h3>
               <div className="space-y-6">
                  {Object.entries(devScore.breakdown).map(([key, value]) => (
                    <div key={key}>
                       <div className="flex justify-between text-xs font-black uppercase mb-3">
                          <span className="text-slate-400">{key.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="text-indigo-400">{value}%</span>
                       </div>
                       <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${value}%` }} />
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 shadow-xl">
               <h3 className="text-sm font-black text-white mb-6 flex items-center gap-2">
                  <Zap size={20} className="text-yellow-400" />
                  AI Key Insights
               </h3>
               <div className="space-y-4">
                  {aiEvaluation.feedbackSections.whatYouDidWell.slice(0, 2).map((item, i) => (
                    <div key={i} className="flex gap-3 text-sm font-medium text-slate-300">
                       <span className="text-emerald-500">✓</span>
                       {item}
                    </div>
                  ))}
                  <div className="pt-4 mt-4 border-t border-slate-700">
                     <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Complexity</p>
                     <div className="flex gap-4">
                        <div className="bg-slate-700/50 px-3 py-2 rounded-xl border border-slate-600 flex-1">
                           <p className="text-[10px] text-slate-400 font-bold mb-0.5">Time</p>
                           <p className="text-xs font-black text-white">{aiEvaluation.timeComplexity.bigO}</p>
                        </div>
                        <div className="bg-slate-700/50 px-3 py-2 rounded-xl border border-slate-600 flex-1">
                           <p className="text-[10px] text-slate-400 font-bold mb-0.5">Space</p>
                           <p className="text-xs font-black text-white">{aiEvaluation.spaceComplexity.bigO}</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default PublicEvaluation;
