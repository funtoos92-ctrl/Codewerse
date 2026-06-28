import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, Video, Send, Brain, Star, Clock, 
  ChevronRight, ArrowLeft, Play, Pause, 
  RotateCcw, CheckCircle2, AlertCircle, Loader2,
  TrendingUp, MessageSquare, User, Bot, Sparkles,
  Award, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const BehavioralCoach = () => {
  const [phase, setPhase] = useState('setup'); // setup | session | feedback
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [selectedTopic, setSelectedTopic] = useState('Conflict Resolution');
  const topics = [
    { title: 'Conflict Resolution', desc: 'Handling disagreements with team members' },
    { title: 'Problem Solving', desc: 'Explaining how you tackle complex obstacles' },
    { title: 'Leadership', desc: 'Demonstrating ownership and initiative' },
    { title: 'Failure/Mistakes', desc: 'Learning and growing from setbacks' }
  ];

  const [currentQuestion, setCurrentQuestion] = useState("Tell me about a time you had a significant disagreement with a teammate. How did you handle it and what was the outcome?");
  
  const startRecording = () => {
    setIsRecording(true);
    setTimer(0);
  };

  const stopRecording = () => {
    setIsRecording(false);
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setPhase('feedback');
      toast.success('AI Session Analysis Complete!', {
         icon: '🧘',
         style: { borderRadius: '15px', background: '#333', color: '#fff' }
      });
    }, 3500);
  };

  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-160px)] flex flex-col">
      <AnimatePresence mode="wait">
        {phase === 'setup' && (
          <motion.div 
            key="setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col items-center justify-center space-y-8"
          >
             <div className="text-center">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-2xl mx-auto mb-6">
                   <User size={40} />
                </div>
                <h2 className="text-4xl font-black text-slate-800 dark:text-white">Behavioral AI Coach</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg max-w-lg mx-auto"> Master the STAR method and soft skills with real-time feedback on your confidence and delivery. </p>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-3xl">
                {topics.map(t => (
                  <button
                    key={t.title}
                    onClick={() => setSelectedTopic(t.title)}
                    className={`p-6 rounded-3xl border-2 text-left transition-all ${selectedTopic === t.title ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20' : 'border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900'}`}
                  >
                     <h4 className="font-black text-slate-800 dark:text-white flex items-center justify-between">
                        {t.title}
                        {selectedTopic === t.title && <CheckCircle2 size={18} className="text-indigo-500" />}
                     </h4>
                     <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.desc}</p>
                  </button>
                ))}
             </div>

             <button 
               onClick={() => setPhase('session')}
               className="px-12 py-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xl shadow-2xl shadow-indigo-500/30 transition-all flex items-center gap-3"
             >
                Start Coaching Session
                <ChevronRight size={24} />
             </button>
          </motion.div>
        )}

        {phase === 'session' && (
          <motion.div 
             key="session"
             initial={{ opacity: 0, scale: 0.95 }}
             animate={{ opacity: 1, scale: 1 }}
             className="flex-1 flex gap-8 items-stretch"
          >
             {/* Main Area */}
             <div className="flex-1 flex flex-col gap-6">
                {/* Question Box */}
                <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-5">
                      <MessageSquare size={120} />
                   </div>
                   <div className="relative z-10">
                      <div className="flex items-center gap-2 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-4">
                         <Bot size={14} /> AI Interviewer
                      </div>
                      <h3 className="text-2xl font-black text-slate-800 dark:text-white leading-relaxed">
                         "{currentQuestion}"
                      </h3>
                   </div>
                </div>

                {/* Response / Video Mockup */}
                <div className="flex-1 bg-slate-200 dark:bg-slate-900 rounded-3xl border-4 border-white dark:border-slate-800 relative shadow-inner overflow-hidden flex items-center justify-center">
                   <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/0 to-black/40" />
                   
                   {isRecording ? (
                     <div className="text-center z-10">
                        <div className="w-24 h-24 rounded-full border-4 border-rose-500 flex items-center justify-center animate-pulse mb-4 mx-auto">
                           <div className="w-16 h-16 rounded-full bg-rose-500" />
                        </div>
                        <div className="text-4xl font-black text-white tabular-nums drop-shadow-md">{formatTime(timer)}</div>
                        <p className="text-white/80 font-bold mt-2 uppercase tracking-widest text-sm">Recording your response...</p>
                     </div>
                   ) : isAnalyzing ? (
                     <div className="text-center z-10 p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-700 max-w-sm">
                        <Loader2 size={48} className="text-indigo-500 animate-spin mx-auto mb-4" />
                        <h4 className="text-xl font-black text-slate-800 dark:text-white">Analyzing Behavioral Cues</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Our AI is evaluating your structure, filler words, and confidence level.</p>
                     </div>
                   ) : (
                     <div className="text-center z-10">
                        <div className="w-20 h-20 rounded-full bg-indigo-600/20 text-indigo-500 flex items-center justify-center mb-4 mx-auto cursor-pointer" onClick={startRecording}>
                           <Play size={40} className="fill-current ml-1" />
                        </div>
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Click to Start Recording</p>
                     </div>
                   )}

                   {/* Recording Controls */}
                   {isRecording && (
                     <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
                        <button 
                           onClick={stopRecording}
                           className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-3 rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-rose-500/20 transition-all active:scale-95"
                        >
                           Stop & Analyze
                        </button>
                     </div>
                   )}
                </div>
             </div>

             {/* Sidebar Coaching Tips */}
             <div className="w-80 space-y-6">
                <div className="bg-slate-900 rounded-3xl p-6 text-white border border-slate-800 shadow-xl overflow-hidden relative">
                   <div className="absolute -right-4 -top-4 opacity-10">
                      <Brain size={120} />
                   </div>
                   <h4 className="text-sm font-black mb-4 flex items-center gap-2">
                       <Sparkles size={16} className="text-yellow-400" /> Coaching Tips
                   </h4>
                   <div className="space-y-4">
                      <div className="flex items-start gap-3">
                         <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 text-[10px] font-black italic">S</div>
                         <p className="text-xs text-slate-400"><span className="text-white font-bold">Situation:</span> Describe the context clearly but concisely.</p>
                      </div>
                      <div className="flex items-start gap-3">
                         <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 text-[10px] font-black italic">T</div>
                         <p className="text-xs text-slate-400"><span className="text-white font-bold">Task:</span> What was the specific goal or challenge?</p>
                      </div>
                      <div className="flex items-start gap-3">
                         <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 text-[10px] font-black italic">A</div>
                         <p className="text-xs text-slate-400"><span className="text-white font-bold">Action:</span> Focus on YOUR specific contributions.</p>
                      </div>
                      <div className="flex items-start gap-3">
                         <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 text-[10px] font-black italic">R</div>
                         <p className="text-xs text-slate-400"><span className="text-white font-bold">Result:</span> Quantify the outcome whenever possible.</p>
                      </div>
                   </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-white dark:border-slate-700 shadow-sm flex-1">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Live Analysis Cues</h4>
                   <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
                         <span className="text-[10px] font-bold text-slate-500">Pacing</span>
                         <span className="text-[10px] font-black text-emerald-500">OPTIMAL</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
                         <span className="text-[10px] font-bold text-slate-500">Confidence</span>
                         <span className="text-[10px] font-black text-indigo-500 text-right">SCANNING...</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 opacity-40">
                         <span className="text-[10px] font-bold text-slate-500">Eye Contact</span>
                         <span className="text-[10px] font-black text-slate-400">WAITING</span>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        )}

        {phase === 'feedback' && (
          <motion.div 
            key="feedback"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col items-center"
          >
             <div className="text-center mb-10">
                <div className="text-5xl mb-4">👏</div>
                <h2 className="text-3xl font-black text-slate-800 dark:text-white">Great Session!</h2>
                <p className="text-slate-500 dark:text-slate-400">Here's how you performed according to our AI analysis.</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-4xl mb-8">
                {[
                  { label: 'STAR Structure', score: 88, icon: Target, color: 'text-indigo-500' },
                  { label: 'Confidence', score: 72, icon: TrendingUp, color: 'text-emerald-500' },
                  { label: 'Clarity', score: 94, icon: Award, color: 'text-purple-500' },
                  { label: 'Time Mgmt', score: 65, icon: Clock, color: 'text-amber-500' }
                ].map(stat => (
                  <div key={stat.label} className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm text-center">
                     <stat.icon className={`mx-auto mb-3 ${stat.color}`} size={24} />
                     <div className="text-3xl font-black text-slate-800 dark:text-white mb-1">{stat.score}</div>
                     <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</div>
                  </div>
                ))}
             </div>

             <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 overflow-hidden mb-12 shadow-sm">
                <div className="p-8 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                   <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-2 mb-1">
                      <Sparkles className="text-yellow-500" size={18} /> Detailed AI Observations
                   </h3>
                   <p className="text-xs text-slate-500">Personalized feedback based on your response audio and pacing.</p>
                </div>
                <div className="p-8 space-y-6">
                   <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                         <CheckCircle2 size={24} />
                      </div>
                      <div>
                         <h4 className="font-black text-slate-800 dark:text-white text-sm">Quantifiable Results</h4>
                         <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            You did an excellent job at the end by mentioning the "15% performance increase." This creates a strong, verifiable impact in the interviewer's mind.
                         </p>
                      </div>
                   </div>
                   <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                         <AlertCircle size={24} />
                      </div>
                      <div>
                         <h4 className="font-black text-slate-800 dark:text-white text-sm">Filler Words Usage</h4>
                         <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            You used "actually" and "kind of" about 12 times in 2 minutes. Try pausing silently for a second when you need to think instead of using these fillers.
                         </p>
                      </div>
                   </div>
                </div>
             </div>

             <div className="flex gap-4">
                <button 
                  onClick={() => setPhase('setup')}
                  className="px-8 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black text-sm hover:bg-slate-50 dark:hover:bg-slate-900 transition-all flex items-center gap-2"
                >
                   <RotateCcw size={18} /> New Session
                </button>
                <button className="px-8 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-xl shadow-indigo-500/20 transition-all">
                   Save Session to History
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BehavioralCoach;
