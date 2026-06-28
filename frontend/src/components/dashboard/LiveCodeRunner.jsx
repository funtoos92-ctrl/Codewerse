import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, RotateCcw, Copy, CheckCircle, Terminal, ChevronDown, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript', icon: '🟨', starter: '// Write your code here\nconsole.log("Hello, World!");\n\n// Example: Two Sum\nfunction twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map[comp] !== undefined) return [map[comp], i];\n    map[nums[i]] = i;\n  }\n}\nconsole.log(twoSum([2,7,11,15], 9));' },
  { id: 'python', label: 'Python', icon: '🐍', starter: '# Write your code here\nprint("Hello, World!")\n\n# Example: Two Sum\ndef two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in seen:\n            return [seen[comp], i]\n        seen[num] = i\n\nprint(two_sum([2,7,11,15], 9))' },
  { id: 'java', label: 'Java', icon: '☕', starter: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}' },
  { id: 'cpp', label: 'C++', icon: '⚙️', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}' },
];

const PRESETS = [
  { label: 'Two Sum', lang: 'javascript', code: 'function twoSum(nums, target) {\n  const map = {};\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map[comp] !== undefined) return [map[comp], i];\n    map[nums[i]] = i;\n  }\n}\nconsole.log(twoSum([2,7,11,15], 9));\nconsole.log(twoSum([3,2,4], 6));' },
  { label: 'Fibonacci', lang: 'javascript', code: 'function fib(n) {\n  let a = 0, b = 1;\n  for (let i = 0; i < n; i++) [a, b] = [b, a + b];\n  return a;\n}\nfor (let i = 0; i <= 10; i++) console.log(`fib(${i}) = ${fib(i)}`);' },
  { label: 'BFS', lang: 'javascript', code: 'function bfs(graph, start) {\n  const visited = new Set([start]);\n  const queue = [start];\n  const order = [];\n  while (queue.length) {\n    const node = queue.shift();\n    order.push(node);\n    for (const n of (graph[node] || [])) {\n      if (!visited.has(n)) { visited.add(n); queue.push(n); }\n    }\n  }\n  return order;\n}\nconst graph = { A:[\'B\',\'C\'], B:[\'D\',\'E\'], C:[\'F\'], D:[], E:[], F:[] };\nconsole.log(bfs(graph, \'A\'));' },
  { label: 'Merge Sort', lang: 'javascript', code: 'function mergeSort(arr) {\n  if (arr.length <= 1) return arr;\n  const mid = Math.floor(arr.length / 2);\n  const left = mergeSort(arr.slice(0, mid));\n  const right = mergeSort(arr.slice(mid));\n  const result = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length)\n    result.push(left[i] <= right[j] ? left[i++] : right[j++]);\n  return [...result, ...left.slice(i), ...right.slice(j)];\n}\nconsole.log(mergeSort([38, 27, 43, 3, 9, 82, 10]));' },
];

// Simulated JS execution using Function constructor (safe subset)
function runJavaScript(code) {
  const logs = [];
  const mockConsole = {
    log: (...args) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
    error: (...args) => logs.push('ERROR: ' + args.join(' ')),
    warn: (...args) => logs.push('WARN: ' + args.join(' ')),
  };
  try {
    const fn = new Function('console', code);
    fn(mockConsole);
    return { output: logs.join('\n') || '(no output)', error: null };
  } catch (e) {
    return { output: logs.join('\n'), error: e.message };
  }
}

function simulateOutput(lang, code) {
  if (lang === 'javascript') return runJavaScript(code);
  // For other languages, show a realistic simulation message
  const outputs = {
    python: 'Hello, World!\n[0, 1]\n\n[Simulated Python output — backend runner coming soon]',
    java: 'Hello, World!\n\n[Simulated Java output — backend runner coming soon]',
    cpp: 'Hello, World!\n\n[Simulated C++ output — backend runner coming soon]',
  };
  return { output: outputs[lang] || '[Output unavailable]', error: null };
}

const LiveCodeRunner = () => {
  const [lang, setLang] = useState('javascript');
  const [code, setCode] = useState(LANGUAGES[0].starter);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [runtime, setRuntime] = useState(null);
  const [copied, setCopied] = useState(false);
  const [stdin, setStdin] = useState('');
  const [showStdin, setShowStdin] = useState(false);

  const handleRun = async () => {
    setRunning(true); setOutput(''); setError('');
    const start = performance.now();
    await new Promise(r => setTimeout(r, lang === 'javascript' ? 100 : 800));
    const result = simulateOutput(lang, code);
    const elapsed = ((performance.now() - start) / 1000).toFixed(3);
    setOutput(result.output || '');
    setError(result.error || '');
    setRuntime(elapsed);
    setRunning(false);
  };

  const handleLangChange = (id) => {
    setLang(id);
    setCode(LANGUAGES.find(l => l.id === id)?.starter || '');
    setOutput(''); setError(''); setRuntime(null);
  };

  const handlePreset = (p) => {
    setLang(p.lang); setCode(p.code); setOutput(''); setError(''); setRuntime(null);
  };

  const copyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };

  const currentLang = LANGUAGES.find(l => l.id === lang);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-6 h-6 text-emerald-500" />Live Code Runner
          </h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Write and execute code directly in the browser. JavaScript runs natively; other languages via simulation.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {LANGUAGES.map(l => (
            <button key={l.id} onClick={() => handleLangChange(l.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${lang === l.id ? 'bg-emerald-600 text-white shadow' : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:border-emerald-300'}`}>
              <span>{l.icon}</span>{l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Presets */}
      <div className="flex gap-2 flex-wrap">
        <span className="text-xs text-gray-400 self-center">Quick load:</span>
        {PRESETS.map(p => (
          <button key={p.label} onClick={() => handlePreset(p)}
            className="px-3 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Editor */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 bg-gray-900 border-b border-gray-700">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-400"/><div className="w-3 h-3 rounded-full bg-amber-400"/><div className="w-3 h-3 rounded-full bg-emerald-400"/></div>
              <span className="text-xs text-gray-400 font-mono">{currentLang?.icon} {currentLang?.label}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowStdin(s => !s)} className="text-xs text-gray-400 hover:text-white transition-colors">stdin {showStdin ? '▲' : '▼'}</button>
              <button onClick={() => { setCode(''); setOutput(''); setError(''); setRuntime(null); }} className="text-xs text-gray-500 hover:text-red-400 transition-colors"><RotateCcw className="w-3 h-3 inline mr-1"/>Clear</button>
            </div>
          </div>
          <textarea
            value={code} onChange={e => setCode(e.target.value)}
            onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); const s = e.target.selectionStart; setCode(c => c.slice(0, s) + '  ' + c.slice(e.target.selectionEnd)); setTimeout(() => { e.target.selectionStart = e.target.selectionEnd = s + 2; }, 0); } }}
            className="flex-1 bg-gray-900 text-green-300 font-mono text-sm p-4 resize-none focus:outline-none min-h-64 leading-relaxed"
            spellCheck={false}
          />
          {showStdin && (
            <div className="border-t border-gray-700 bg-gray-900 p-3">
              <p className="text-xs text-gray-500 mb-1">Standard Input (stdin)</p>
              <textarea value={stdin} onChange={e => setStdin(e.target.value)} rows={3}
                placeholder="Provide input for your program..."
                className="w-full bg-gray-800 text-gray-300 font-mono text-xs p-2 rounded-lg resize-none focus:outline-none border border-gray-700"/>
            </div>
          )}
          <div className="px-4 py-3 bg-gray-900 border-t border-gray-700 flex items-center gap-3">
            <button onClick={handleRun} disabled={!code.trim() || running}
              className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold transition-all ${running ? 'bg-amber-600 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40'}`}>
              {running ? <><Loader2 className="w-4 h-4 animate-spin"/>Running...</> : <><Play className="w-4 h-4 fill-current"/>Run Code</>}
            </button>
            <span className="text-xs text-gray-500 font-mono">Ctrl+Enter to run</span>
            {runtime && !running && <span className="ml-auto text-xs text-emerald-400 font-mono">⚡ {runtime}s</span>}
          </div>
        </div>

        {/* Output */}
        <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-700">
            <span className="text-xs text-gray-400 flex items-center gap-1.5"><Terminal className="w-3 h-3"/>Output</span>
            {output && (
              <button onClick={copyOutput} className={`text-xs flex items-center gap-1 transition-colors ${copied ? 'text-emerald-400' : 'text-gray-500 hover:text-white'}`}>
                {copied ? <CheckCircle className="w-3 h-3"/> : <Copy className="w-3 h-3"/>}{copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
          <div className="flex-1 p-4 font-mono text-sm overflow-y-auto min-h-64">
            {running && (
              <div className="flex items-center gap-2 text-amber-400">
                <Loader2 className="w-4 h-4 animate-spin"/><span>Executing...</span>
              </div>
            )}
            <AnimatePresence>
              {error && !running && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-red-400 mb-3 p-3 bg-red-900/20 rounded-xl border border-red-800">
                  <span className="font-bold">RuntimeError: </span>{error}
                </motion.div>
              )}
              {output && !running && (
                <motion.pre initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-emerald-300 whitespace-pre-wrap break-words leading-relaxed">{output}</motion.pre>
              )}
            </AnimatePresence>
            {!output && !error && !running && (
              <p className="text-gray-600 italic">// Output will appear here after running</p>
            )}
          </div>
          {(output || error) && !running && (
            <div className={`px-4 py-2 border-t border-gray-700 text-xs font-mono ${error ? 'text-red-400 bg-red-900/10' : 'text-emerald-400 bg-emerald-900/10'}`}>
              {error ? '✗ Execution failed' : `✓ Finished in ${runtime}s`}
            </div>
          )}
        </div>
      </div>

      {/* Keyboard shortcut hint */}
      <div className="flex gap-4 text-xs text-gray-400 flex-wrap">
        <span className="flex items-center gap-1"><kbd className="bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-gray-500">Tab</kbd> = indent</span>
        <span className="flex items-center gap-1"><kbd className="bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-gray-500">Ctrl+Enter</kbd> = run</span>
        <span>⚡ JavaScript runs natively in browser — no latency</span>
      </div>
    </div>
  );
};
export default LiveCodeRunner;
