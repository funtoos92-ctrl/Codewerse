import React, { useState, useEffect } from 'react';
import {
  Map, CheckCircle2, Circle, Lock, ChevronRight, Loader2, RefreshCw,
  Brain, BookOpen, Code2, Target, Zap, Star, Trophy, ArrowRight,
  ExternalLink, Sparkles, Clock, TrendingUp, Play, ChevronDown, ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import toast from 'react-hot-toast';

/* ── Static fallback roadmaps by weak skill ──────────────────── */
const STATIC_ROADMAPS = {
  codeQuality: {
    title: 'Code Quality Mastery',
    description: 'A curated path to write clean, maintainable, professional-grade code',
    estimatedWeeks: 6,
    phases: [
      {
        id: 'p1', title: 'Clean Code Fundamentals', icon: '📖', color: 'indigo', weeks: '1-2',
        topics: [
          { id: 't1', title: 'SOLID Principles', kind: 'concept', done: true, resources: [{ title: 'SOLID Explained', url: 'https://refactoring.guru/principles' }] },
          { id: 't2', title: 'Meaningful Naming', kind: 'concept', done: true, resources: [{ title: 'Clean Code Book', url: '#' }] },
          { id: 't3', title: 'DRY & KISS Principles', kind: 'concept', done: false, resources: [] },
          { id: 't4', title: 'Function Design (one thing rule)', kind: 'practice', done: false, resources: [] },
        ]
      },
      {
        id: 'p2', title: 'Code Review & Refactoring', icon: '🔍', color: 'purple', weeks: '3-4',
        topics: [
          { id: 't5', title: 'Identifying Code Smells', kind: 'concept', done: false, resources: [{ title: 'Refactoring Guru', url: 'https://refactoring.guru/smells' }] },
          { id: 't6', title: 'Extract Method refactoring', kind: 'practice', done: false, resources: [] },
          { id: 't7', title: 'Conduct a peer code review', kind: 'challenge', done: false, resources: [] },
        ]
      },
      {
        id: 'p3', title: 'Testing & Quality Gates', icon: '🧪', color: 'emerald', weeks: '5-6',
        topics: [
          { id: 't8', title: 'Unit Testing Basics', kind: 'concept', done: false, resources: [] },
          { id: 't9', title: 'Write tests for 3 problems', kind: 'challenge', done: false, resources: [] },
          { id: 't10', title: 'Submit & score 85+ on quality', kind: 'challenge', done: false, resources: [] },
        ]
      },
    ]
  },
  security: {
    title: 'Security-First Coding',
    description: 'Learn to write code that handles edge cases, validates input, and prevents common vulnerabilities',
    estimatedWeeks: 5,
    phases: [
      {
        id: 'p1', title: 'Security Foundations', icon: '🛡️', color: 'rose', weeks: '1-2',
        topics: [
          { id: 't1', title: 'Input Validation & Sanitization', kind: 'concept', done: false, resources: [{ title: 'OWASP Input Validation', url: 'https://owasp.org/www-community/controls/Input_Validation_Cheat_Sheet' }] },
          { id: 't2', title: 'Null / Edge Case Handling', kind: 'practice', done: false, resources: [] },
          { id: 't3', title: 'Common injection patterns', kind: 'concept', done: false, resources: [] },
        ]
      },
      {
        id: 'p2', title: 'Defensive Programming', icon: '⚔️', color: 'amber', weeks: '3-4',
        topics: [
          { id: 't4', title: 'Error handling best practices', kind: 'concept', done: false, resources: [] },
          { id: 't5', title: 'Boundary value analysis', kind: 'practice', done: false, resources: [] },
          { id: 't6', title: 'Submit code scoring 85+ in security', kind: 'challenge', done: false, resources: [] },
        ]
      },
    ]
  },
  performance: {
    title: 'Performance Optimization',
    description: 'Master time & space complexity and write blazing-fast algorithms',
    estimatedWeeks: 8,
    phases: [
      {
        id: 'p1', title: 'Complexity Analysis', icon: '⏱️', color: 'amber', weeks: '1-2',
        topics: [
          { id: 't1', title: 'Big-O Notation', kind: 'concept', done: false, resources: [{ title: 'Big-O Cheat Sheet', url: 'https://bigocheatsheet.com' }] },
          { id: 't2', title: 'Space vs Time trade-offs', kind: 'concept', done: false, resources: [] },
          { id: 't3', title: 'Analyze 5 solutions for complexity', kind: 'practice', done: false, resources: [] },
        ]
      },
      {
        id: 'p2', title: 'Data Structure Optimization', icon: '🗄️', color: 'indigo', weeks: '3-5',
        topics: [
          { id: 't4', title: 'Hash Maps for O(1) lookups', kind: 'concept', done: false, resources: [] },
          { id: 't5', title: 'Stack & Queue patterns', kind: 'practice', done: false, resources: [] },
          { id: 't6', title: 'Sliding Window technique', kind: 'practice', done: false, resources: [] },
        ]
      },
      {
        id: 'p3', title: 'Advanced Algorithms', icon: '🧠', color: 'purple', weeks: '6-8',
        topics: [
          { id: 't7', title: 'Dynamic Programming basics', kind: 'concept', done: false, resources: [{ title: 'DP Patterns', url: '#' }] },
          { id: 't8', title: 'Binary Search mastery', kind: 'practice', done: false, resources: [] },
          { id: 't9', title: 'Score 85+ in performance', kind: 'challenge', done: false, resources: [] },
        ]
      },
    ]
  },
  readability: {
    title: 'Readable Code Excellence',
    description: 'Make your code a joy to read and maintain for yourself and your team',
    estimatedWeeks: 4,
    phases: [
      {
        id: 'p1', title: 'Documentation & Comments', icon: '📝', color: 'cyan', weeks: '1-2',
        topics: [
          { id: 't1', title: 'JSDoc / Docstring practices', kind: 'concept', done: false, resources: [] },
          { id: 't2', title: 'Comment the "why", not the "what"', kind: 'concept', done: false, resources: [] },
          { id: 't3', title: 'Add documentation to 3 submissions', kind: 'practice', done: false, resources: [] },
        ]
      },
      {
        id: 'p2', title: 'Code Organization', icon: '🗂️', color: 'emerald', weeks: '3-4',
        topics: [
          { id: 't4', title: 'Consistent formatting & linting', kind: 'concept', done: false, resources: [] },
          { id: 't5', title: 'Logical code structure patterns', kind: 'practice', done: false, resources: [] },
          { id: 't6', title: 'Score 85+ in readability', kind: 'challenge', done: false, resources: [] },
        ]
      },
    ]
  },
};

/* ── Kind badge ──────────────────────────────────────────────── */
const kindBadge = {
  concept: { label: 'Learn', bg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  practice: { label: 'Practice', bg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  challenge: { label: 'Challenge', bg: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' },
};

const phaseColors = {
  indigo: { header: 'from-indigo-500 to-purple-500', dot: 'bg-indigo-500', ring: 'ring-indigo-400', light: 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800' },
  purple: { header: 'from-purple-500 to-violet-500', dot: 'bg-purple-500', ring: 'ring-purple-400', light: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800' },
  emerald: { header: 'from-emerald-500 to-teal-500', dot: 'bg-emerald-500', ring: 'ring-emerald-400', light: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' },
  rose: { header: 'from-rose-500 to-pink-500', dot: 'bg-rose-500', ring: 'ring-rose-400', light: 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800' },
  amber: { header: 'from-amber-500 to-orange-500', dot: 'bg-amber-500', ring: 'ring-amber-400', light: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' },
  cyan: { header: 'from-cyan-500 to-blue-500', dot: 'bg-cyan-500', ring: 'ring-cyan-400', light: 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-200 dark:border-cyan-800' },
};

/* ── Phase Card ───────────────────────────────────────────────── */
const PhaseCard = ({ phase, index, onToggleTopic }) => {
  const [expanded, setExpanded] = useState(index === 0);
  const colors = phaseColors[phase.color] || phaseColors.indigo;
  const completed = phase.topics.filter(t => t.done).length;
  const total = phase.topics.length;
  const pct = Math.round((completed / total) * 100);
  const isComplete = completed === total;

  return (
    <div className={`rounded-2xl border overflow-hidden shadow-sm ${isComplete ? 'border-emerald-300 dark:border-emerald-700' : 'border-slate-200 dark:border-slate-700'}`}>
      {/* Phase header */}
      <button
        className={`w-full flex items-center justify-between p-4 bg-gradient-to-r ${colors.header} text-white`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{phase.icon}</span>
          <div className="text-left">
            <div className="text-xs font-bold opacity-80 uppercase tracking-wider">Phase {index + 1} · Weeks {phase.weeks}</div>
            <div className="font-black text-base">{phase.title}</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs font-bold opacity-80">{completed}/{total} done</div>
            <div className="font-black text-lg">{pct}%</div>
          </div>
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* Progress bar */}
      <div className="h-1.5 bg-slate-200 dark:bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
          className={`h-full bg-gradient-to-r ${colors.header}`}
        />
      </div>

      {/* Topics list */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-slate-800 overflow-hidden"
          >
            <div className="p-4 space-y-2">
              {phase.topics.map((topic, ti) => {
                const { label, bg } = kindBadge[topic.kind] || kindBadge.concept;
                return (
                  <div
                    key={topic.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${topic.done ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'}`}
                    onClick={() => onToggleTopic(phase.id, topic.id)}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${topic.done ? 'bg-emerald-500 shadow-sm shadow-emerald-300' : 'border-2 border-slate-300 dark:border-slate-600'}`}>
                      {topic.done && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm font-semibold ${topic.done ? 'text-emerald-700 dark:text-emerald-400 line-through opacity-75' : 'text-slate-800 dark:text-slate-200'}`}>
                        {topic.title}
                      </span>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full flex-shrink-0 ${bg}`}>{label}</span>
                    {topic.resources?.length > 0 && (
                      <a
                        href={topic.resources[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="text-indigo-500 hover:text-indigo-700 transition-colors flex-shrink-0"
                        title={topic.resources[0].title}
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Main LearningRoadmap ─────────────────────────────────────── */
const LearningRoadmap = ({ data }) => {
  const weakSkillKey = data?.weakestSkill?.name || 'performance';
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedFocus, setSelectedFocus] = useState(weakSkillKey);
  const [phases, setPhases] = useState([]);

  const skillOptions = [
    { key: 'codeQuality', label: 'Code Quality', icon: '✨' },
    { key: 'security', label: 'Security', icon: '🛡️' },
    { key: 'performance', label: 'Performance', icon: '⚡' },
    { key: 'readability', label: 'Readability', icon: '📖' },
  ];

  // Load roadmap based on focus
  const loadRoadmap = async (focus, useAI = false) => {
    setLoading(true);
    let rm = null;
    if (useAI) {
      try {
        const res = await api.post('/submissions/generate-roadmap', {
          weakestSkill: focus,
          skillAverages: data?.skillAverages,
          overallStats: data?.overallStats,
        });
        rm = res.data?.roadmap;
      } catch {
        toast('Using curated roadmap (AI unavailable)', { icon: 'ℹ️' });
      }
    }
    if (!rm) rm = STATIC_ROADMAPS[focus] || STATIC_ROADMAPS.performance;
    setRoadmap(rm);
    // Deep-clone phases with toggle state
    setPhases(rm.phases.map(p => ({ ...p, topics: p.topics.map(t => ({ ...t })) })));
    setLoading(false);
  };

  useEffect(() => {
    loadRoadmap(selectedFocus);
  }, [selectedFocus]);

  const handleToggleTopic = (phaseId, topicId) => {
    setPhases(prev => prev.map(p => p.id === phaseId
      ? { ...p, topics: p.topics.map(t => t.id === topicId ? { ...t, done: !t.done } : t) }
      : p
    ));
  };

  const totalTopics = phases.reduce((s, p) => s + p.topics.length, 0);
  const completedTopics = phases.reduce((s, p) => s + p.topics.filter(t => t.done).length, 0);
  const overallPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const skill = data?.skillAverages?.[selectedFocus] || 0;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
            <Map className="text-white" size={18} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white">Learning Roadmap</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">AI-curated path to improve your weakest skills</p>
          </div>
        </div>
        <button
          onClick={() => loadRoadmap(selectedFocus, true)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 transition-all disabled:opacity-60"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {loading ? 'Generating...' : 'AI Personalize'}
        </button>
      </div>

      {/* Skill Focus Selector */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Choose Your Focus Area</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {skillOptions.map(opt => {
            const val = data?.skillAverages?.[opt.key] || 0;
            const isWeak = opt.key === (data?.weakestSkill?.name);
            return (
              <button
                key={opt.key}
                onClick={() => setSelectedFocus(opt.key)}
                className={`relative p-3 rounded-xl border-2 transition-all text-left ${selectedFocus === opt.key ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-900/50'}`}
              >
                {isWeak && (
                  <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center">
                    <span className="text-[8px] text-white font-black">!</span>
                  </div>
                )}
                <div className="text-xl mb-1.5">{opt.icon}</div>
                <div className={`text-xs font-black ${selectedFocus === opt.key ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>{opt.label}</div>
                <div className="mt-1.5 h-1 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div className={`h-full rounded-full ${val >= 75 ? 'bg-emerald-500' : val >= 55 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${val}%` }} />
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{val}/100</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overall Progress */}
      {roadmap && (
        <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-5 text-white shadow-xl shadow-indigo-500/20">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="text-xs font-bold opacity-70 uppercase tracking-wider mb-1">{roadmap.title}</div>
              <h3 className="text-xl font-black mb-1">{completedTopics} / {totalTopics} topics completed</h3>
              <p className="text-indigo-200 text-sm">{roadmap.description}</p>
            </div>
            <div className="text-center">
              <div className="relative w-20 h-20">
                <svg viewBox="0 0 36 36" className="rotate-[-90deg] w-20 h-20">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3.5" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round"
                    strokeDasharray={`${overallPct} ${100 - overallPct}`}
                    strokeDashoffset="0"
                    style={{ transition: 'stroke-dasharray 1s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-black">{overallPct}%</span>
                </div>
              </div>
              <div className="text-xs font-bold opacity-70 mt-1">complete</div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 text-sm flex-wrap">
            <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
              <Clock size={13} /> {roadmap.estimatedWeeks} weeks
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
              <Target size={13} /> Current: {skill}/100
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
              <Trophy size={13} /> Goal: 85/100
            </div>
          </div>
        </div>
      )}

      {/* Phases */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <Loader2 size={40} className="animate-spin text-indigo-500" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">Generating your personalized roadmap...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {phases.map((phase, i) => (
            <PhaseCard key={phase.id} phase={phase} index={i} onToggleTopic={handleToggleTopic} />
          ))}
        </div>
      )}

      {/* Recommended Problems */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
        <h3 className="font-black text-slate-800 dark:text-white text-sm flex items-center gap-2 mb-4">
          <Code2 size={15} className="text-indigo-500" /> Recommended Practice Problems
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { title: 'Two Sum', difficulty: 'Easy', topic: selectedFocus.replace(/([A-Z])/g, ' $1'), xp: '+25 XP' },
            { title: 'Merge Intervals', difficulty: 'Medium', topic: selectedFocus.replace(/([A-Z])/g, ' $1'), xp: '+50 XP' },
            { title: 'LRU Cache', difficulty: 'Hard', topic: selectedFocus.replace(/([A-Z])/g, ' $1'), xp: '+100 XP' },
          ].map(p => (
            <div key={p.title} className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all group cursor-pointer">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-sm text-slate-800 dark:text-white">{p.title}</h4>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${p.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-700' : p.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>{p.difficulty}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{p.topic} focus</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-[10px] font-black text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400 px-2 py-0.5 rounded-full">{p.xp}</span>
                <ArrowRight size={14} className="text-indigo-500 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LearningRoadmap;
