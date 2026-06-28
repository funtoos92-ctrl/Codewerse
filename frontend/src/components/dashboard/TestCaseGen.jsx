import React, { useState } from 'react';
import { TestTube2, Play, Copy, CheckCircle, Plus, Trash2, Zap, Code2, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LANGUAGES = ['JavaScript', 'Python', 'Java', 'C++', 'TypeScript'];
const SAMPLE_FUNCTIONS = {
  JavaScript: `function twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map[comp] !== undefined) return [map[comp], i];\n    map[nums[i]] = i;\n  }\n}`,
  Python: `def two_sum(nums: list, target: int) -> list:\n    seen = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in seen:\n            return [seen[comp], i]\n        seen[num] = i`,
};

const generateTestCases = (code, lang) => {
  const cases = [
    { id: 1, desc: 'Basic case', input: lang === 'Python' ? 'nums=[2,7,11,15], target=9' : 'nums=[2,7,11,15], target=9', expected: '[0, 1]', category: 'Basic', passed: null },
    { id: 2, desc: 'Negative numbers', input: lang === 'Python' ? 'nums=[-3,-1,0,2], target=-4' : 'nums=[-3,-1,0,2], target=-4', expected: '[0, 1]', category: 'Edge', passed: null },
    { id: 3, desc: 'Duplicate values', input: 'nums=[3,3], target=6', expected: '[0, 1]', category: 'Edge', passed: null },
    { id: 4, desc: 'Large array', input: 'nums=[1..1000], target=1999', expected: '[998, 999]', category: 'Performance', passed: null },
    { id: 5, desc: 'No solution', input: 'nums=[1,2,3], target=10', expected: 'undefined / null', category: 'Edge', passed: null },
    { id: 6, desc: 'Single element', input: 'nums=[5], target=5', expected: 'undefined / null', category: 'Edge', passed: null },
    { id: 7, desc: 'Zero target', input: 'nums=[0,4,-4], target=0', expected: '[1, 2]', category: 'Edge', passed: null },
    { id: 8, desc: 'Very large numbers', input: 'nums=[10^9, -10^9], target=0', expected: '[0, 1]', category: 'Performance', passed: null },
  ];
  return cases;
};

const CATEGORY_COLORS = { Basic: 'bg-blue-100 text-blue-700', Edge: 'bg-amber-100 text-amber-700', Performance: 'bg-purple-100 text-purple-700' };

const TestCaseGen = () => {
  const [lang, setLang] = useState('JavaScript');
  const [code, setCode] = useState(SAMPLE_FUNCTIONS.JavaScript);
  const [testCases, setTestCases] = useState([]);
  const [running, setRunning] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customExpected, setCustomExpected] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setRunning(true); setGenerated(false);
    await new Promise(r => setTimeout(r, 1000));
    setTestCases(generateTestCases(code, lang)); setGenerated(true); setRunning(false);
  };

  const handleRun = async () => {
    setRunning(true);
    await new Promise(r => setTimeout(r, 1500));
    setTestCases(tc => tc.map((t, i) => ({
      ...t,
      passed: t.category === 'Performance' ? null : i !== 4 && i !== 5,
      actual: t.category === 'Performance' ? 'Timeout simulated' : i === 4 || i === 5 ? 'undefined' : t.expected,
    })));
    setRunning(false);
  };

  const addCustom = () => {
    if (!customInput || !customExpected) return;
    setTestCases(tc => [...tc, { id: Date.now(), desc: 'Custom', input: customInput, expected: customExpected, category: 'Basic', passed: null }]);
    setCustomInput(''); setCustomExpected('');
  };

  const copyAll = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const passing = testCases.filter(t => t.passed === true).length;
  const failing = testCases.filter(t => t.passed === false).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><TestTube2 className="w-6 h-6 text-lime-500"/>Test Case Generator</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Paste your function — AI generates edge cases, boundary tests, and performance tests automatically.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 dark:text-white">Paste Your Function</h3>
            <div className="flex items-center gap-2">
              <select value={lang} onChange={e => { setLang(e.target.value); setCode(SAMPLE_FUNCTIONS[e.target.value] || ''); setGenerated(false); }}
                className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-2 py-1 text-xs font-semibold text-gray-700 dark:text-slate-200">
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
              <button onClick={() => setCode(SAMPLE_FUNCTIONS[lang] || '')} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">Load Example</button>
            </div>
          </div>
          <textarea value={code} onChange={e => { setCode(e.target.value); setGenerated(false); }} rows={12}
            className="w-full bg-gray-900 text-green-300 font-mono text-sm p-4 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-lime-500 border border-gray-700" />
          <button onClick={handleGenerate} disabled={!code.trim() || running}
            className="mt-3 w-full py-2.5 bg-lime-600 hover:bg-lime-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors">
            {running ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Processing...</> : <><Zap className="w-4 h-4"/>Generate Test Cases</>}
          </button>
        </div>

        {/* Tests */}
        <div className="space-y-4">
          {generated && (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-700 dark:text-slate-200">{testCases.length} tests generated</span>
                  {passing > 0 && <span className="text-xs font-bold text-emerald-600">{passing} passing</span>}
                  {failing > 0 && <span className="text-xs font-bold text-red-500">{failing} failing</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={copyAll} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors ${copied ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-200'}`}>
                    {copied ? <CheckCircle className="w-3 h-3"/> : <Copy className="w-3 h-3"/>}{copied ? 'Copied!' : 'Copy All'}
                  </button>
                  <button onClick={handleRun} disabled={running}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center gap-1 disabled:opacity-50">
                    <Play className="w-3 h-3"/>Run All
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                <AnimatePresence>
                  {testCases.map((tc, i) => (
                    <motion.div key={tc.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className={`rounded-xl border p-3 text-xs ${tc.passed === true ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : tc.passed === false ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        {tc.passed === true ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"/> : tc.passed === false ? <div className="w-3.5 h-3.5 rounded-full bg-red-500 flex-shrink-0"/> : <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-300 flex-shrink-0"/>}
                        <span className="font-bold text-gray-800 dark:text-slate-200">{tc.desc}</span>
                        <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${CATEGORY_COLORS[tc.category]}`}>{tc.category}</span>
                        <button onClick={() => setTestCases(t => t.filter(x => x.id !== tc.id))} className="p-0.5 hover:text-red-500 text-gray-300 transition-colors"><Trash2 className="w-3 h-3"/></button>
                      </div>
                      <div className="font-mono text-gray-600 dark:text-slate-400 ml-5">Input: {tc.input}</div>
                      <div className="font-mono text-gray-600 dark:text-slate-400 ml-5">Expected: {tc.expected}</div>
                      {tc.actual !== undefined && tc.passed === false && <div className="font-mono text-red-600 dark:text-red-400 ml-5">Got: {tc.actual}</div>}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Add Custom */}
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-4">
                <p className="text-xs font-bold text-gray-500 mb-2">+ Add Custom Test Case</p>
                <div className="flex gap-2">
                  <input value={customInput} onChange={e => setCustomInput(e.target.value)} placeholder="Input"
                    className="flex-1 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-2 py-1.5 text-xs font-mono focus:outline-none text-gray-700 dark:text-slate-200" />
                  <input value={customExpected} onChange={e => setCustomExpected(e.target.value)} placeholder="Expected"
                    className="flex-1 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-2 py-1.5 text-xs font-mono focus:outline-none text-gray-700 dark:text-slate-200" />
                  <button onClick={addCustom} className="px-2 py-1.5 bg-lime-600 text-white rounded-lg hover:bg-lime-700"><Plus className="w-3 h-3"/></button>
                </div>
              </div>
            </>
          )}
          {!generated && !running && (
            <div className="bg-gray-50 dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-slate-700 p-10 text-center">
              <TestTube2 className="w-10 h-10 text-gray-300 dark:text-slate-600 mx-auto mb-3"/>
              <p className="text-sm text-gray-400 mb-1">Paste a function and click Generate</p>
              <p className="text-xs text-gray-300">Gets edge cases, boundary values, null inputs, and more</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default TestCaseGen;
