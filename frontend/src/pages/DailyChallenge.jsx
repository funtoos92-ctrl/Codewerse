import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import confetti from 'canvas-confetti';
import { Play, ArrowLeft, Lightbulb, Clock, Database, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MOCK_CHALLENGE = {
  id: '1',
  title: 'Two Sum',
  difficulty: 'Easy',
  category: 'Arrays',
  description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
  examples: [
    { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }
  ],
  constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9'],
  timeComplexity: 'O(N)',
  spaceComplexity: 'O(N)',
  starterCode: {
    javascript: '/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nfunction twoSum(nums, target) {\n  // Your code here\n}',
    python: 'def twoSum(nums, target):\n    # Your code here\n    pass',
  },
  hints: [
    { order: 1, content: 'A really brute force way would be to search for all possible pairs of numbers but that would be too slow.' },
    { order: 2, content: 'Try using a HashMap to store the numbers you have seen so far.' }
  ]
};

const DailyChallenge = () => {
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(MOCK_CHALLENGE);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(MOCK_CHALLENGE.starterCode.javascript);
  const [hintsUnlocked, setHintsUnlocked] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(challenge.starterCode[lang] || '');
  };

  const handleUnlockHint = () => {
    if (hintsUnlocked < challenge.hints.length) {
      setHintsUnlocked(prev => prev + 1);
    }
  };

  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#6366f1', '#a855f7', '#fbbf24']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#6366f1', '#a855f7', '#fbbf24']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    setResult(null);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      
      // Mock passing condition
      if (code.length > 20) {
        setResult({ success: true, message: 'All test cases passed! +1 Streak 🔥' });
        fireConfetti();
      } else {
        setResult({ success: false, message: 'Tests failed. Please check your logic.' });
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col font-sans">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors"
          >
            <ArrowLeft size={20} className="text-slate-400" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded text-xs">Daily</span>
              {challenge.title}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`flex items-center gap-2 px-5 py-1.5 rounded-lg font-medium text-sm transition-all shadow-lg ${
               isSubmitting ? 'bg-indigo-600/50 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 hover:-translate-y-0.5 shadow-indigo-500/25 text-white'
            }`}
          >
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <Play size={16} className="fill-current" />
            )}
            Submit
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Left Side: Problem Description */}
        <div className="w-full lg:w-[45%] h-[50vh] lg:h-auto border-r border-slate-800 overflow-y-auto p-6 custom-scrollbar bg-slate-900/20">
          <div className="flex gap-3 mb-6">
            <span className="text-xs font-semibold bg-green-500/10 text-green-400 px-2.5 py-1 rounded-full border border-green-500/20">
              {challenge.difficulty}
            </span>
            <span className="text-xs font-medium bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700">
              {challenge.category}
            </span>
          </div>

          <p className="text-slate-300 mb-8 leading-relaxed text-sm whitespace-pre-wrap">
            {challenge.description}
          </p>

          <h3 className="text-white font-semibold mb-4 text-sm tracking-wide">Examples</h3>
          <div className="space-y-4 mb-8">
            {challenge.examples.map((ex, idx) => (
              <div key={idx} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                <div className="mb-2"><span className="text-slate-500 text-xs font-mono select-none">Input: </span><code className="text-sm font-mono text-indigo-300">{ex.input}</code></div>
                <div className="mb-2"><span className="text-slate-500 text-xs font-mono select-none">Output: </span><code className="text-sm font-mono text-emerald-300">{ex.output}</code></div>
                {ex.explanation && <div><span className="text-slate-500 text-xs font-mono select-none">Explain: </span><span className="text-sm text-slate-400">{ex.explanation}</span></div>}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
             <div className="bg-slate-800/30 border border-slate-700/50 p-4 rounded-xl flex items-center gap-3">
               <Clock className="text-blue-400" size={20} />
               <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Time</p>
                  <p className="font-mono text-sm text-slate-200">{challenge.timeComplexity}</p>
               </div>
             </div>
             <div className="bg-slate-800/30 border border-slate-700/50 p-4 rounded-xl flex items-center gap-3">
               <Database className="text-purple-400" size={20} />
               <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Space</p>
                  <p className="font-mono text-sm text-slate-200">{challenge.spaceComplexity}</p>
               </div>
             </div>
          </div>

          <h3 className="text-white font-semibold mb-3 text-sm tracking-wide">Constraints</h3>
          <ul className="list-disc list-inside space-y-1.5 mb-8 text-slate-400 font-mono text-xs bg-slate-800/20 p-4 rounded-xl border border-slate-700/30">
            {challenge.constraints.map((c, idx) => <li key={idx}>{c}</li>)}
          </ul>

          {/* Gamified Hint System */}
          <div className="mt-10 border-t border-slate-800 pt-8">
            <h3 className="text-white font-semibold mb-4 text-sm flex items-center gap-2">
              <Lightbulb size={16} className="text-yellow-500" />
              Progressive Hints
            </h3>
            <div className="space-y-3">
              {challenge.hints.map((hint, idx) => (
                <div key={idx}>
                  {hintsUnlocked > idx ? (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-200/90 p-4 rounded-xl text-sm"
                    >
                      <strong className="text-yellow-500 mr-2">Hint {idx + 1}:</strong>
                      {hint.content}
                    </motion.div>
                  ) : hintsUnlocked === idx ? (
                    <button 
                      onClick={handleUnlockHint}
                      className="w-full py-3 border border-dashed border-slate-600 rounded-xl text-slate-500 hover:text-yellow-500 hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all text-sm font-medium"
                    >
                      Unlock Hint {idx + 1}
                    </button>
                  ) : (
                    <div className="w-full py-3 border border-slate-800 rounded-xl text-slate-700 bg-slate-900/50 flex justify-center items-center text-sm font-medium cursor-not-allowed">
                      Locked
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Code Editor */}
        <div className="flex-1 flex flex-col h-[50vh] lg:h-autorelative">
          <div className="flex-1 border-b border-slate-800 relative">
             <Editor
                height="100%"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={setCode}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: 'JetBrains Mono, monospace',
                  padding: { top: 24, bottom: 24 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                }}
             />
          </div>

          {/* Results Panel */}
          <AnimatePresence>
            {result && (
              <motion.div 
                initial={{ opacity: 0, y: '100%' }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: '100%' }}
                transition={{ type: 'spring', damping: 20 }}
                className={`p-6 border-t ${result.success ? 'bg-emerald-950/40 border-emerald-900' : 'bg-red-950/40 border-red-900'}`}
              >
                <div className="flex items-start gap-3">
                  {result.success ? (
                    <div className="mt-1 p-1 bg-emerald-500/20 text-emerald-400 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                      <CheckCircle size={24} />
                    </div>
                  ) : (
                    <div className="mt-1 p-1 bg-red-500/20 text-red-400 rounded-full">
                      <AlertTriangle size={24} />
                    </div>
                  )}
                  <div>
                    <h3 className={`font-bold text-lg ${result.success ? 'text-emerald-400' : 'text-red-400'}`}>
                      {result.success ? 'Success!' : 'Compilation Error / Test Failed'}
                    </h3>
                    <p className={`text-sm mt-1 ${result.success ? 'text-emerald-300' : 'text-red-300/80'}`}>
                      {result.message}
                    </p>
                    
                    {result.success && (
                      <button 
                        onClick={() => navigate('/dashboard')}
                        className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Return to Dashboard
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default DailyChallenge;
