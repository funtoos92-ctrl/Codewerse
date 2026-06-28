import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, Share2, Download, Save, Trash2, 
  ArrowRight, Square, Circle, Type, Pointer,
  Zap, Brain, Layout, Database, Network, Server,
  MessageSquare, Loader2, Play, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const SystemDesignBoard = () => {
  const [elements, setElements] = useState([
    { id: 1, type: 'server', label: 'Load Balancer', x: 200, y: 150 },
    { id: 2, type: 'database', label: 'Main DB (PG)', x: 450, y: 300 },
    { id: 3, type: 'server', label: 'API Gateway', x: 450, y: 150 },
    { id: 4, type: 'cache', label: 'Redis Cache', x: 700, y: 150 }
  ]);
  
  const [selectedTool, setSelectedTool] = useState('select');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState(null);

  const tools = [
    { id: 'select', icon: Pointer, label: 'Select' },
    { id: 'box', icon: Square, label: 'Component' },
    { id: 'db', icon: Database, label: 'Datastore' },
    { id: 'text', icon: Type, label: 'Annotation' },
    { id: 'arrow', icon: ArrowRight, label: 'Flow' }
  ];

  const runAnalysis = () => {
    setIsAnalyzing(true);
    setAiReport(null);
    
    setTimeout(() => {
      setIsAnalyzing(false);
      setAiReport({
        score: 85,
        strengths: ['Clear separation of concerns', 'Redundant data layer'],
        bottlenecks: ['Single point of failure at Load Balancer', 'Potential latency in Redis write-through'],
        suggestions: ['Implement a standby LB', 'Consider a CDN for static assets']
      });
      toast.success('Architecture analysis complete!', {
        icon: '🧠',
        style: { borderRadius: '15px', background: '#333', color: '#fff' }
      });
    }, 3000);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col space-y-4">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between shadow-sm">
         <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
               <Layout size={20} />
            </div>
            <div>
               <h3 className="font-black text-slate-800 dark:text-white text-sm">System Design Whiteboard</h3>
               <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live AI Collaboration</span>
               </div>
            </div>
         </div>

         <div className="flex items-center gap-2">
            <button className="p-2.5 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-all" title="Share">
               <Share2 size={18} />
            </button>
            <button className="p-2.5 rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-all" title="Reset">
               <Trash2 size={18} />
            </button>
            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
            <button 
              onClick={runAnalysis}
              disabled={isAnalyzing}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-black text-xs shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
            >
               {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Brain size={14} />}
               {isAnalyzing ? 'Analyzing Topology...' : 'Analyze Architecture'}
            </button>
         </div>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
         {/* Sidebar Tools */}
         <div className="w-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 flex flex-col items-center py-6 gap-4">
            {tools.map(tool => (
              <button
                key={tool.id}
                onClick={() => setSelectedTool(tool.id)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${selectedTool === tool.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                title={tool.label}
              >
                <tool.icon size={20} />
              </button>
            ))}
         </div>

         {/* Canvas Area */}
         <div className="flex-1 bg-slate-100 dark:bg-slate-900 rounded-[2.5rem] relative overflow-hidden border-4 border-white dark:border-slate-800 shadow-inner group">
            <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_2px,transparent_2px)] [background-size:30px_30px] opacity-40" />
            
            {/* Mock Elements */}
            {elements.map(el => (
              <motion.div
                key={el.id}
                drag
                dragMomentum={false}
                className="absolute w-32 h-24 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl flex flex-col items-center justify-center gap-2 cursor-grab active:cursor-grabbing p-2"
                style={{ left: el.x, top: el.y }}
              >
                 <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-indigo-500">
                    {el.type === 'server' && <Server size={18} />}
                    {el.type === 'database' && <Database size={18} />}
                    {el.type === 'cache' && <Zap size={18} />}
                 </div>
                 <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-wider text-center line-clamp-2">{el.label}</span>
                 
                 {/* Drag handle dots */}
                 <div className="absolute -top-1 -left-1 w-2 h-2 bg-indigo-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}

            {/* AI Floating Hint */}
            <div className="absolute bottom-6 left-6 right-6">
               <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur border border-white dark:border-slate-700 rounded-2xl p-4 flex items-center justify-between shadow-2xl">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white animate-pulse">
                        <Sparkles size={16} />
                     </div>
                     <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {aiReport ? "Analysis ready. See bottlenecks in the right panel." : "Drag components to design your system. Click Analyze for AI feedback."}
                     </p>
                  </div>
                  <button className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:underline">Dismiss</button>
               </div>
            </div>
         </div>

         {/* Right Intelligence Panel */}
         <AnimatePresence>
            {aiReport ? (
              <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className="w-80 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden shadow-xl"
              >
                 <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                    <div className="flex items-center justify-between mb-4">
                       <h4 className="font-black text-slate-800 dark:text-white text-sm">Architecture Report</h4>
                       <span className="text-2xl font-black text-indigo-600">{aiReport.score}</span>
                    </div>
                    <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-600" style={{ width: `${aiReport.score}%` }} />
                    </div>
                 </div>

                 <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                    <div>
                       <h5 className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                          <Zap size={12} className="fill-current" /> Strengths
                       </h5>
                       <ul className="space-y-2">
                          {aiReport.strengths.map((s, i) => (
                            <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 flex-shrink-0" />
                               {s}
                            </li>
                          ))}
                       </ul>
                    </div>

                    <div>
                       <h5 className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                          <Box size={12} className="fill-current" /> Bottlenecks
                       </h5>
                       <ul className="space-y-2">
                          {aiReport.bottlenecks.map((s, i) => (
                            <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                               <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1 flex-shrink-0" />
                               {s}
                            </li>
                          ))}
                       </ul>
                    </div>

                    <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl">
                       <h5 className="text-[10px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest mb-2">AI Suggestion</h5>
                       <p className="text-xs text-indigo-900 dark:text-indigo-300 font-medium leading-relaxed">
                          "Your database layer is robust, but consider adding a secondary read-replica to handle high traffic read operations without impacting write performance."
                       </p>
                    </div>
                 </div>

                 <div className="p-4 border-t border-slate-100 dark:border-slate-700">
                    <button 
                      onClick={() => setAiReport(null)}
                      className="w-full py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
                    >
                       Dismiss Report
                    </button>
                 </div>
              </motion.div>
            ) : (
              <div className="w-80 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center p-8 text-center">
                 <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600 mb-4">
                    <Brain size={32} />
                 </div>
                 <h4 className="font-black text-slate-500 dark:text-slate-400 text-sm">Intelligence Idle</h4>
                 <p className="text-[10px] text-slate-400 mt-2">Finish your design and click Analyze to get professional feedback on your architecture.</p>
              </div>
            )}
         </AnimatePresence>
      </div>
    </div>
  );
};

export default SystemDesignBoard;
