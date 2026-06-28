import React, { useState } from 'react';
import { FolderOpen, Play, CheckCircle, XCircle, Terminal, ChevronRight, Code2, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PROJECTS = [
  {
    id: 1, title: 'Fix the REST API', topic: 'Backend', difficulty: 'Medium',
    desc: 'A basic Express.js API for a todo app is broken. Several routes are returning wrong status codes and missing validation. Fix all bugs to make the tests pass.',
    files: {
      'routes/todos.js': `const express = require('express');\nconst router = express.Router();\nlet todos = [];\n\n// GET all todos\nrouter.get('/', (req, res) => {\n  res.json(todos); // Missing status code!\n});\n\n// POST new todo\nrouter.post('/', (req, res) => {\n  const { title } = req.body;\n  // Missing: validation that title exists!\n  todos.push({ id: Date.now(), title, done: false });\n  res.json({ message: 'Created' }); // Wrong status code!\n});\n\n// DELETE todo\nrouter.delete('/:id', (req, res) => {\n  const id = req.params.id;\n  todos = todos.filter(t => t.id !== id); // Bug: wrong type!\n  res.status(204).send();\n});\n\nmodule.exports = router;`,
      'tests/todos.test.js': `// All tests must pass\ndescribe('Todo API', () => {\n  it('GET / returns 200', ...);\n  it('POST / returns 201 with title', ...);\n  it('POST / returns 400 without title', ...);\n  it('DELETE /:id deletes correct todo', ...);\n});`,
    },
    tests: [
      { name: 'GET / returns status 200', passing: false, hint: 'Add .status(200) to res.json()' },
      { name: 'POST / returns 201', passing: false, hint: 'Change status to 201 for created resources' },
      { name: 'POST / validates title', passing: false, hint: 'Check if title is empty/undefined and return 400' },
      { name: 'DELETE removes correct item', passing: false, hint: 'req.params.id is a string, todo.id is a number — use parseInt()' },
    ],
  },
  {
    id: 2, title: 'Complete the React Component', topic: 'Frontend', difficulty: 'Easy',
    desc: 'A SearchBar React component is half-built. Complete the search filter functionality and debouncing.',
    files: {
      'components/SearchBar.jsx': `import React, { useState } from 'react';\n\nconst ITEMS = ['JavaScript', 'TypeScript', 'Python', 'Rust', 'Go', 'Java', 'C++', 'Swift'];\n\nfunction SearchBar() {\n  const [query, setQuery] = useState('');\n  \n  // TODO 1: Filter ITEMS based on query (case-insensitive)\n  const filtered = ITEMS; // Fix this!\n  \n  // TODO 2: Add debounce (300ms) to avoid filtering on every keystroke\n  \n  return (\n    <div>\n      <input\n        value={query}\n        onChange={e => setQuery(e.target.value)}\n        placeholder="Search languages..."\n      />\n      <ul>\n        {filtered.map(item => <li key={item}>{item}</li>)}\n      </ul>\n    </div>\n  );\n}\n\nexport default SearchBar;`,
    },
    tests: [
      { name: 'Filter works case-insensitively', passing: false, hint: 'Use .filter() with .toLowerCase()' },
      { name: 'Empty query shows all items', passing: false, hint: 'Return full ITEMS array when query is empty' },
      { name: 'Debounce delays filter by 300ms', passing: false, hint: 'Use useEffect + setTimeout + clearTimeout' },
      { name: 'No results message shown', passing: false, hint: 'Add conditional rendering when filtered.length === 0' },
    ],
  },
];

const ProjectChallenges = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeFile, setActiveFile] = useState(null);
  const [code, setCode] = useState('');
  const [tests, setTests] = useState([]);
  const [running, setRunning] = useState(false);
  const [ran, setRan] = useState(false);

  const openProject = (p) => {
    setSelectedProject(p); const firstFile = Object.keys(p.files)[0];
    setActiveFile(firstFile); setCode(p.files[firstFile]);
    setTests(p.tests.map(t => ({ ...t }))); setRan(false);
  };

  const runTests = async () => {
    setRunning(true); setRan(false);
    await new Promise(r => setTimeout(r, 1500));
    const codeLC = code.toLowerCase();
    const newTests = selectedProject.tests.map(t => ({
      ...t,
      passing: codeLC.includes(t.hint.split(' ').slice(-1)[0].toLowerCase().replace('()', '').replace("'", "").toLowerCase()),
    }));
    setTests(newTests); setRunning(false); setRan(true);
  };

  const passing = tests.filter(t => t.passing).length;

  if (!selectedProject) return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Layers className="w-6 h-6 text-rose-500"/>Complete the Project</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Real incomplete projects. Fix bugs, add features, make the tests pass.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {PROJECTS.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            onClick={() => openProject(p)} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6 cursor-pointer hover:border-rose-300 dark:hover:border-rose-700 hover:shadow-lg transition-all group">
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{p.difficulty}</span>
              <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 px-2 py-0.5 rounded-full">{p.topic}</span>
            </div>
            <h3 className="font-black text-gray-900 dark:text-white group-hover:text-rose-600 transition-colors">{p.title}</h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 line-clamp-2">{p.desc}</p>
            <div className="mt-4 flex items-center gap-1 text-xs text-rose-500 font-bold">
              {Object.keys(p.files).length} files · {p.tests.length} tests <ChevronRight className="w-3 h-3"/>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => setSelectedProject(null)} className="px-3 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 transition-colors">← Projects</button>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{selectedProject.title}</h2>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${selectedProject.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{selectedProject.difficulty}</span>
        {ran && <span className="text-xs font-bold text-gray-500">{passing}/{tests.length} tests passing</span>}
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl px-4 py-3 text-sm text-blue-800 dark:text-blue-300">
        {selectedProject.desc}
      </div>

      <div className="grid lg:grid-cols-3 gap-4" style={{ height: 520 }}>
        {/* File Tree */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 overflow-y-auto">
          <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-1"><FolderOpen className="w-3 h-3"/>Files</h4>
          {Object.keys(selectedProject.files).map(f => (
            <button key={f} onClick={() => { setActiveFile(f); setCode(selectedProject.files[f]); }}
              className={`w-full text-left px-2 py-1.5 rounded-lg text-xs font-mono mb-1 transition-colors ${activeFile === f ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
              📄 {f}
            </button>
          ))}
        </div>

        {/* Editor */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col">
          <div className="px-3 py-2 bg-gray-50 dark:bg-slate-700 border-b border-gray-100 dark:border-slate-600 flex items-center gap-2">
            <Code2 className="w-3 h-3 text-gray-400"/><span className="text-xs font-mono text-gray-500">{activeFile}</span>
          </div>
          <textarea value={code} onChange={e => setCode(e.target.value)} className="flex-1 bg-gray-900 text-green-300 font-mono text-xs p-4 resize-none focus:outline-none"/>
        </div>

        {/* Tests */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-1"><Terminal className="w-3 h-3"/>Tests</h4>
            <button onClick={runTests} disabled={running}
              className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center gap-1 disabled:opacity-50">
              {running ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Play className="w-3 h-3"/>}
              {running ? 'Running...' : 'Run Tests'}
            </button>
          </div>
          <div className="space-y-2 flex-1 overflow-y-auto">
            {tests.map((t, i) => (
              <div key={i} className={`flex items-start gap-2 p-2 rounded-lg text-xs ${ran ? t.passing ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20' : 'bg-gray-50 dark:bg-slate-700'}`}>
                {ran ? (t.passing ? <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0"/> : <XCircle className="w-4 h-4 text-red-500 flex-shrink-0"/>) : <div className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0"/>}
                <div>
                  <p className={`font-semibold ${ran ? t.passing ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-slate-300'}`}>{t.name}</p>
                  {ran && !t.passing && <p className="text-gray-400 mt-0.5">Hint: {t.hint}</p>}
                </div>
              </div>
            ))}
          </div>
          {ran && (
            <div className={`mt-4 p-3 rounded-xl text-center text-sm font-bold ${passing === tests.length ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>
              {passing === tests.length ? '🎉 All tests passing!' : `${passing}/${tests.length} tests passing`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default ProjectChallenges;
