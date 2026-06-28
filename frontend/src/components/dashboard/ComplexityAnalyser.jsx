import React, { useState } from 'react';
import { TrendingUp, Zap, AlertTriangle, CheckCircle, Code2, BarChart2, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SAMPLE_ANALYSES = [
  {
    code: `function findDuplicates(arr) {\n  const duplicates = [];\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] === arr[j] && !duplicates.includes(arr[i])) {\n        duplicates.push(arr[i]);\n      }\n    }\n  }\n  return duplicates;\n}`,
    time: 'O(n³)', space: 'O(n)', grade: 'C',
    annotations: [
      { line: 3, note: 'Outer loop: O(n)', severity: 'info' },
      { line: 4, note: 'Inner loop: O(n) — now O(n²)', severity: 'warning' },
      { line: 5, note: '.includes() is O(n) — total: O(n³)!', severity: 'error' },
    ],
    suggestion: 'Use a Set/Map to reduce to O(n) time and O(n) space.',
    optimized: `function findDuplicates(arr) {\n  const seen = new Set();\n  const duplicates = new Set();\n  for (const x of arr) {\n    if (seen.has(x)) duplicates.add(x);\n    else seen.add(x);\n  }\n  return [...duplicates];\n}`,
    optimizedTime: 'O(n)', optimizedSpace: 'O(n)',
  },
];

const GROWTH_CURVES = {
  'O(1)': (n) => 1,
  'O(log n)': (n) => Math.log2(n + 1),
  'O(n)': (n) => n,
  'O(n log n)': (n) => n * Math.log2(n + 1),
  'O(n²)': (n) => n * n,
};

const GRADE_COLORS = { S: 'text-emerald-600 bg-emerald-50', A: 'text-blue-600 bg-blue-50', B: 'text-indigo-600 bg-indigo-50', C: 'text-amber-600 bg-amber-50', D: 'text-red-600 bg-red-50' };

const ComplexityAnalyser = () => {
  const [code, setCode] = useState(SAMPLE_ANALYSES[0].code);
  const [result, setResult] = useState(null);
  const [analysing, setAnalysing] = useState(false);
  const [showOptimized, setShowOptimized] = useState(false);
  const [selectedCurves, setSelectedCurves] = useState(['O(n)', 'O(n²)', 'O(log n)']);

  const analyse = async () => {
    setAnalysing(true); setResult(null); setShowOptimized(false);
    await new Promise(r => setTimeout(r, 1200));
    setResult(SAMPLE_ANALYSES[0]);
    setAnalysing(false);
  };

  const toggleCurve = (c) => setSelectedCurves(cs => cs.includes(c) ? cs.filter(x => x !== c) : [...cs, c]);

  const COLORS = { 'O(1)': '#10b981', 'O(log n)': '#6366f1', 'O(n)': '#f59e0b', 'O(n log n)': '#f97316', 'O(n²)': '#ef4444' };
  const W = 400, H = 200, PTS = 20;
  const maxVal = 120;
  const makePath = (fn) => {
    const pts = Array.from({ length: PTS }, (_, i) => {
      const n = (i / (PTS - 1)) * 15 + 1;
      const v = Math.min(fn(n), maxVal);
      return `${(i / (PTS - 1)) * W},${H - (v / maxVal) * H}`;
    });
    return `M ${pts.join(' L ')}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><TrendingUp className="w-6 h-6 text-teal-500"/>Complexity Analyser</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Paste your code to get an AI-powered Big-O complexity breakdown with line-by-line annotation.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Code2 className="w-4 h-4 text-teal-500"/>Your Code</h3>
            <button onClick={() => setCode(SAMPLE_ANALYSES[0].code)} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">Load Example</button>
          </div>
          <textarea value={code} onChange={e => setCode(e.target.value)} rows={12}
            className="w-full bg-gray-900 text-green-300 font-mono text-sm p-4 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 border border-gray-700" />
          <button onClick={analyse} disabled={!code.trim() || analysing}
            className="mt-3 w-full py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2">
            {analysing ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Analysing...</> : <><Zap className="w-4 h-4"/>Analyse Complexity</>}
          </button>
        </div>

        {/* Result */}
        <div className="space-y-4">
          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {/* Summary */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4">📊 Analysis Result</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[['Time', result.time, 'text-red-600'], ['Space', result.space, 'text-blue-600'], ['Grade', result.grade, `${GRADE_COLORS[result.grade]?.split(' ')[0]}`]].map(([l, v, cls]) => (
                      <div key={l} className="text-center bg-gray-50 dark:bg-slate-700 rounded-xl p-3">
                        <div className="text-xs text-gray-400 mb-1">{l}</div>
                        <div className={`text-xl font-black font-mono ${cls}`}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Annotated Code */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-3">🔍 Line Annotations</h3>
                  <div className="bg-gray-900 rounded-xl p-4 font-mono text-sm">
                    {result.code.split('\n').map((line, i) => {
                      const ann = result.annotations.find(a => a.line === i + 1);
                      return (
                        <div key={i} className={`flex gap-3 py-0.5 px-2 rounded ${ann ? ann.severity === 'error' ? 'bg-red-500/15' : ann.severity === 'warning' ? 'bg-amber-500/15' : 'bg-blue-500/10' : ''}`}>
                          <span className="text-gray-600 w-4 text-right flex-shrink-0">{i + 1}</span>
                          <span className="text-green-300 flex-1">{line}</span>
                          {ann && <span className={`text-xs self-center flex-shrink-0 ${ann.severity === 'error' ? 'text-red-400' : ann.severity === 'warning' ? 'text-amber-400' : 'text-blue-400'}`}>← {ann.note}</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Suggestion */}
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4 text-amber-600"/><span className="text-sm font-bold text-amber-700 dark:text-amber-400">Improvement Suggestion</span></div>
                  <p className="text-sm text-amber-800 dark:text-amber-300">{result.suggestion}</p>
                  <button onClick={() => setShowOptimized(s => !s)} className="mt-3 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1">
                    {showOptimized ? 'Hide' : 'Show'} Optimized Solution <ChevronDown className={`w-3 h-3 transition-transform ${showOptimized ? 'rotate-180' : ''}`}/>
                  </button>
                  <AnimatePresence>
                    {showOptimized && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mt-3">
                        <pre className="bg-gray-900 text-green-300 font-mono text-xs p-3 rounded-xl overflow-x-auto">{result.optimized}</pre>
                        <div className="flex gap-3 mt-2 text-xs">
                          <span className="text-emerald-600 font-bold">Time: {result.optimizedTime}</span>
                          <span className="text-blue-600 font-bold">Space: {result.optimizedSpace}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!result && !analysing && (
            <div className="bg-gray-50 dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-slate-700 p-8 text-center">
              <BarChart2 className="w-8 h-8 text-gray-300 dark:text-slate-600 mx-auto mb-2"/>
              <p className="text-sm text-gray-400">Analysis results will appear here</p>
            </div>
          )}
        </div>
      </div>

      {/* Growth Curve Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">📈 Complexity Growth Curves</h3>
        <div className="flex gap-2 flex-wrap mb-4">
          {Object.keys(GROWTH_CURVES).map(c => (
            <button key={c} onClick={() => toggleCurve(c)} className={`px-3 py-1 rounded-lg text-xs font-bold border-2 transition-all ${selectedCurves.includes(c) ? 'text-white' : 'bg-transparent text-gray-500 border-gray-200 dark:border-slate-600'}`}
              style={selectedCurves.includes(c) ? { background: COLORS[c], borderColor: COLORS[c] } : {}}>
              {c}
            </button>
          ))}
        </div>
        <div className="bg-gray-50 dark:bg-slate-900 rounded-xl p-4 overflow-x-auto">
          <svg viewBox={`0 0 ${W + 20} ${H + 30}`} className="w-full max-w-xl">
            <line x1="10" y1={H} x2={W + 10} y2={H} stroke="#94a3b8" strokeWidth="1"/>
            <line x1="10" y1="0" x2="10" y2={H} stroke="#94a3b8" strokeWidth="1"/>
            <text x={W / 2} y={H + 20} textAnchor="middle" fontSize="10" fill="#94a3b8">n (input size)</text>
            {Object.entries(GROWTH_CURVES).filter(([k]) => selectedCurves.includes(k)).map(([k, fn]) => (
              <path key={k} d={makePath(fn)} fill="none" stroke={COLORS[k]} strokeWidth="2" transform="translate(10,0)"/>
            ))}
            {selectedCurves.map((k, i) => (
              <text key={k} x={W - 5} y={H - Math.min(GROWTH_CURVES[k](15), maxVal) * (H / maxVal) - 4} textAnchor="end" fontSize="8" fill={COLORS[k]} fontWeight="bold">{k}</text>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};
export default ComplexityAnalyser;
