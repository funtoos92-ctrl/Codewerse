import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Brain, Play, Send, Loader2, ChevronRight, Clock, Target, Star,
  Code2, MessageSquare, RotateCcw, Download, CheckCircle2, X,
  Lightbulb, AlertCircle, Trophy, TrendingUp, BarChart2, Mic,
  ThumbsUp, ThumbsDown, Zap, ArrowLeft, User, Bot, HelpCircle,
  BookOpen, Flame
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import confetti from 'canvas-confetti';

// ─── Constants ─────────────────────────────────────────────────────────────────
const DIFFICULTIES = [
  { id: 'easy',   label: 'Easy',   color: 'emerald', desc: 'Suitable for internships & junior roles' },
  { id: 'medium', label: 'Medium', color: 'amber',   desc: 'Mid-level engineering interviews' },
  { id: 'hard',   label: 'Hard',   color: 'rose',    desc: 'FAANG & senior engineer prep' },
];

const TOPICS = [
  'Arrays & Strings', 'Linked Lists', 'Trees & Graphs', 'Dynamic Programming',
  'Sorting & Searching', 'Hash Maps', 'Recursion', 'System Design',
  'OOP Concepts', 'SQL & Databases',
];

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'sql', label: 'SQL' },
  { value: 'r', label: 'R' },
  { value: 'perl', label: 'Perl' },
  { value: 'haskell', label: 'Haskell' },
  { value: 'scala', label: 'Scala' },
  { value: 'lua', label: 'Lua' }
];

// Mock interview problems (fallback if API unavailable)
const MOCK_PROBLEMS = {
  easy: {
    title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nReturn the answer in any order.`,
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] == 9, so return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    constraints: ['2 ≤ nums.length ≤ 10⁴', '-10⁹ ≤ nums[i] ≤ 10⁹', 'Only one valid answer exists.'],
    hints: ['Try using a hash map to store seen values', 'For each element, check if target - element exists in your map'],
    followUp: 'Can you come up with an algorithm that is less than O(n²) time complexity?',
  },
  medium: {
    title: 'Longest Substring Without Repeating Characters',
    description: `Given a string \`s\`, find the length of the longest substring without repeating characters.`,
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with the length of 1.' },
    ],
    constraints: ['0 ≤ s.length ≤ 5 × 10⁴', 's consists of English letters, digits, symbols and spaces.'],
    hints: ['Use the sliding window technique', 'Keep track of character positions in a map'],
    followUp: 'What if the string contains only ASCII characters?',
  },
  hard: {
    title: 'Median of Two Sorted Arrays',
    description: `Given two sorted arrays \`nums1\` and \`nums2\` of size \`m\` and \`n\` respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be O(log (m+n)).`,
    examples: [
      { input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000', explanation: 'merged = [1,2,3] and median is 2.' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.50000', explanation: 'merged = [1,2,3,4] and median is (2+3)/2 = 2.5.' },
    ],
    constraints: ['nums1.length == m', 'nums2.length == n', '0 ≤ m, n ≤ 1000', '1 ≤ m + n ≤ 2000'],
    hints: ['Think binary search on the partition point', 'Ensure left half elements ≤ right half elements across both arrays'],
    followUp: 'Can you achieve O(log(min(m,n))) time?',
  },
};

// ─── Typing effect component ─────────────────────────────────────────────────
const TypingMessage = ({ text, speed = 12, onDone }) => {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const idx = useRef(0);

  useEffect(() => {
    idx.current = 0;
    setDisplayed('');
    setDone(false);
    const interval = setInterval(() => {
      if (idx.current < text.length) {
        setDisplayed(text.slice(0, idx.current + 1));
        idx.current++;
      } else {
        clearInterval(interval);
        setDone(true);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text]);

  return <span className="whitespace-pre-wrap">{displayed}{!done && <span className="animate-pulse">▌</span>}</span>;
};

// ─── Score Ring ───────────────────────────────────────────────────────────────
const ScoreRing = ({ score, size = 120, label }) => {
  const radius = (size - 16) / 2;
  const circ = 2 * Math.PI * radius;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={8} className="text-slate-200 dark:text-slate-700" />
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${dash} ${circ}`} style={{ transition: 'stroke-dasharray 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black" style={{ color }}>{score}</span>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">/ 100</span>
        </div>
      </div>
      {label && <span className="text-xs font-bold text-slate-600 dark:text-slate-300 text-center">{label}</span>}
    </div>
  );
};

// ─── Chat Message ─────────────────────────────────────────────────────────────
const ChatMsg = ({ msg, isLatest }) => {
  const isBot = msg.role === 'interviewer';
  return (
    <div className={`flex gap-3 ${isBot ? '' : 'flex-row-reverse'}`}>
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-black shadow ${isBot ? 'bg-gradient-to-tr from-indigo-500 to-purple-500 text-white' : 'bg-gradient-to-tr from-slate-700 to-slate-600 text-white'}`}>
        {isBot ? <Bot size={16} /> : <User size={16} />}
      </div>
      <div className={`max-w-[82%] ${isBot ? '' : 'items-end flex flex-col'}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${isBot ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-700' : 'bg-indigo-600 text-white rounded-tr-none'}`}>
          {isBot && isLatest && msg.typing
            ? <TypingMessage text={msg.content} />
            : <span className="whitespace-pre-wrap">{msg.content}</span>
          }
        </div>
        <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>
      </div>
    </div>
  );
};

// ─── Report Card ──────────────────────────────────────────────────────────────
const ReportCard = ({ report, onRestart, onDownload }) => {
  useEffect(() => {
    if (report.overall >= 75) {
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    }
  }, []);

  const grade = report.overall >= 90 ? { label: 'Outstanding', emoji: '🏆', color: 'text-yellow-500' }
    : report.overall >= 80 ? { label: 'Excellent', emoji: '⭐', color: 'text-emerald-500' }
    : report.overall >= 70 ? { label: 'Good', emoji: '✅', color: 'text-blue-500' }
    : report.overall >= 55 ? { label: 'Average', emoji: '📈', color: 'text-amber-500' }
    : { label: 'Needs Practice', emoji: '💪', color: 'text-rose-500' };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4 animate-fadeIn">
      {/* Header */}
      <div className="text-center">
        <div className="text-5xl mb-3">{grade.emoji}</div>
        <h2 className="text-3xl font-black text-slate-800 dark:text-white">{grade.label}</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Interview Performance Report</p>
      </div>

      {/* Score Ring */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
        <div className="flex items-center justify-center gap-12 flex-wrap">
          <ScoreRing score={report.overall} size={130} label="Overall Score" />
          <ScoreRing score={report.problemSolving} size={100} label="Problem Solving" />
          <ScoreRing score={report.codeQuality} size={100} label="Code Quality" />
          <ScoreRing score={report.communication} size={100} label="Communication" />
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5">
          <h3 className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2 mb-3">
            <ThumbsUp size={16} /> Strengths
          </h3>
          <ul className="space-y-2">
            {(report.strengths || ['Structured thinking', 'Good variable naming']).map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 size={14} className="mt-0.5 flex-shrink-0" /> {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-5">
          <h3 className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2 mb-3">
            <Target size={16} /> Areas to Improve
          </h3>
          <ul className="space-y-2">
            {(report.improvements || ['Edge case handling', 'Time complexity analysis']).map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" /> {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* AI Verdict */}
      {report.verdict && (
        <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-5">
          <h3 className="font-bold text-indigo-700 dark:text-indigo-400 flex items-center gap-2 mb-2">
            <Brain size={16} /> AI Interviewer Verdict
          </h3>
          <p className="text-sm text-indigo-800 dark:text-indigo-300 leading-relaxed">{report.verdict}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onRestart}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
        >
          <RotateCcw size={16} /> New Interview
        </button>
        <button
          onClick={onDownload}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5 transition-all"
        >
          <Download size={16} /> Download Report
        </button>
      </div>
    </div>
  );
};

// ─── Main MockInterview Component ─────────────────────────────────────────────
const MockInterview = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Setup state
  const [phase, setPhase] = useState('setup'); // setup | interview | report
  const [config, setConfig] = useState({ difficulty: 'medium', topic: 'Arrays & Strings', language: 'javascript' });

  // Interview state
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState('');
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [hintUsed, setHintUsed] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [report, setReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Timer
  useEffect(() => {
    if (phase === 'interview') {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const addMessage = (role, content, typing = false) => {
    const msg = { role, content, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), typing };
    setMessages(prev => [...prev, msg]);
    return msg;
  };

  // ── Start Interview ──────────────────────────────────────────────────────────
  const startInterview = async () => {
    const prob = MOCK_PROBLEMS[config.difficulty];
    setProblem(prob);
    setStartTime(Date.now());
    setElapsed(0);
    setMessages([]);
    setCode(`// ${prob.title}\n// Write your ${config.language} solution below\n\n`);
    setHintUsed(0);
    setPhase('interview');

    // Opening message from AI interviewer
    setTimeout(() => {
      setIsBotTyping(true);
      setTimeout(() => {
        setIsBotTyping(false);
        addMessage('interviewer',
          `Hello${user?.name ? `, ${user.name}` : ''}! 👋 Welcome to your mock technical interview.\n\nToday I'll be your interviewer. We'll be working on a ${config.difficulty} difficulty problem in the area of ${config.topic}.\n\nI've loaded a classic problem for you. Please take a minute to read it carefully, then share your initial thoughts or approach before you start coding. Good luck! 🚀`,
          true
        );
      }, 1500);
    }, 500);
  };

  // ── Send user message to AI ─────────────────────────────────────────────────
  const sendMessage = async () => {
    if (!userInput.trim() || isBotTyping) return;
    const msg = userInput.trim();
    setUserInput('');
    addMessage('user', msg);
    setIsBotTyping(true);

    try {
      // Build context for the AI
      const context = {
        problem: problem?.title,
        difficulty: config.difficulty,
        userCode: code,
        conversation: messages.map(m => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`).join('\n'),
        userMessage: msg,
        hintsUsed: hintUsed,
        language: config.language,
      };

      // Call backend AI
      const res = await api.post('/submissions/interview-chat', context);
      const reply = res.data?.reply || generateFallbackReply(msg, context);

      setIsBotTyping(false);
      addMessage('interviewer', reply, true);
    } catch (err) {
      // Graceful fallback
      const reply = generateFallbackReply(msg, { problem: problem?.title, userCode: code });
      setIsBotTyping(false);
      addMessage('interviewer', reply, true);
    }
  };

  // Intelligent fallback replies when API is unavailable
  const generateFallbackReply = (userMsg, ctx) => {
    const lower = userMsg.toLowerCase();
    if (lower.includes('brute force') || lower.includes('naive'))
      return `That's a solid starting point! Describing a brute force approach is exactly right — it shows you understand the problem. What's the time complexity of that approach? And can you think of ways to optimize it? 🤔`;
    if (lower.includes('hash') || lower.includes('map') || lower.includes('dictionary'))
      return `Excellent thinking! Using a hash map is often the key to optimizing from O(n²) to O(n). How would you set up the key-value pairs in your map for this problem?`;
    if (lower.includes('o(n') || lower.includes('complexity'))
      return `Great, you're thinking about complexity — that's what interviewers love to see! Can you walk me through *why* it's that complexity? Step through your algorithm once with a small example.`;
    if (lower.includes('stuck') || lower.includes('help') || lower.includes("don't know"))
      return `No worries! Let's break it down. Start by clarifying the output for a tiny example — maybe just 2 elements. What do you expect? Sometimes the smallest case reveals the pattern. 💡`;
    if (lower.includes('done') || lower.includes('finished') || lower.includes('complete'))
      return `Nice work! Let me review your code. Before I do, could you walk me through your solution top-to-bottom, explaining each section? Also — what are the edge cases you've handled?`;
    if (code.length > 100)
      return `I can see you've been coding! Walk me through your approach. Did you consider any edge cases like empty input, negative numbers, or large values? How does your solution handle them?`;
    return `Interesting point! Can you elaborate on that and show me with a concrete example? Walking through your reasoning step by step is a great habit in live interviews. 💬`;
  };

  // ── Use Hint ─────────────────────────────────────────────────────────────────
  const useHint = (hintText) => {
    setHintUsed(h => h + 1);
    addMessage('interviewer', `💡 Hint: ${hintText}\n\n(Note: Using hints will slightly affect your final score, but it's better than staying stuck.)`, true);
    setShowHints(false);
  };

  // ── Submit & Generate Report ──────────────────────────────────────────────────
  const submitSolution = async () => {
    if (!code.trim() || code.trim() === `// ${problem?.title}\n// Write your ${config.language} solution below\n\n`) {
      toast.error('Please write some code before submitting!');
      return;
    }
    setIsGeneratingReport(true);
    clearInterval(timerRef.current);

    addMessage('interviewer', `Thank you for submitting your solution! I'm now analyzing your code, conversation, and overall performance to generate your detailed report...`, true);

    try {
      const res = await api.post('/submissions/interview-report', {
        problem: problem?.title,
        code,
        language: config.language,
        difficulty: config.difficulty,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        hintsUsed: hintUsed,
        timeTaken: elapsed,
      });

      const reportData = res.data?.report || generateFallbackReport();
      setReport(reportData);
    } catch (err) {
      setReport(generateFallbackReport());
    } finally {
      setIsGeneratingReport(false);
      setPhase('report');
    }
  };

  const generateFallbackReport = () => {
    const codeLines = code.split('\n').filter(l => l.trim()).length;
    const msgCount = messages.filter(m => m.role === 'user').length;
    const base = Math.min(100, Math.max(40,
      60 +
      (codeLines > 10 ? 10 : codeLines) +
      (msgCount * 3) -
      (hintUsed * 8) -
      (config.difficulty === 'hard' ? 5 : config.difficulty === 'easy' ? -5 : 0)
    ));

    return {
      overall: base,
      problemSolving: Math.min(100, base + 5),
      codeQuality: Math.min(100, base - 5),
      communication: Math.min(100, base + Math.floor(msgCount * 2)),
      strengths: [
        'Attempted a complete working solution',
        msgCount > 2 ? 'Communicated your thought process well' : 'Showed initiative to think through the problem',
        codeLines > 8 ? 'Wrote a reasonably detailed solution' : 'Understood the core problem requirements',
      ],
      improvements: [
        hintUsed > 0 ? 'Try to solve problems without hints initially' : 'Practice explaining complexity proactively',
        elapsed > 2400 ? 'Work on solving problems more efficiently within time limits' : 'Consider more edge case handling',
        'Practice explaining your code line by line',
      ],
      verdict: `You demonstrated ${base >= 70 ? 'solid' : 'developing'} problem-solving skills on this ${config.difficulty} problem. ${base >= 80 ? 'You would likely pass a real interview round for this type of question.' : base >= 65 ? 'With some more practice on edge cases and complexity analysis, you will be interview-ready soon.' : 'Focus on building your fundamentals and practice more problems of this type.'}`,
    };
  };

  // ── Download PDF Report ──────────────────────────────────────────────────────
  const downloadReport = () => {
    if (!report) return;
    const doc = new jsPDF();
    const pageW = doc.internal.pageSize.getWidth();

    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, pageW, 45, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Mock Technical Interview Report', 20, 22);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Problem: ${problem?.title || 'N/A'} • Difficulty: ${config.difficulty} • Language: ${config.language}`, 20, 32);
    doc.text(`Time: ${formatTime(elapsed)} • Hints used: ${hintUsed} • Date: ${new Date().toLocaleDateString()}`, 20, 40);

    let y = 58;
    doc.setTextColor(79, 70, 229);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Performance Scores', 20, y);
    y += 8;

    doc.autoTable({
      startY: y,
      head: [['Category', 'Score', 'Rating']],
      body: [
        ['Overall', `${report.overall}/100`, report.overall >= 80 ? 'Excellent' : report.overall >= 65 ? 'Good' : 'Needs Improvement'],
        ['Problem Solving', `${report.problemSolving}/100`, report.problemSolving >= 80 ? 'Excellent' : 'Good'],
        ['Code Quality', `${report.codeQuality}/100`, report.codeQuality >= 80 ? 'Excellent' : 'Good'],
        ['Communication', `${report.communication}/100`, report.communication >= 80 ? 'Excellent' : 'Good'],
      ],
      headStyles: { fillColor: [79, 70, 229] },
      theme: 'striped',
    });

    y = doc.lastAutoTable.finalY + 12;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text('AI Interviewer Verdict', 20, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 51, 51);
    doc.setFontSize(10);
    const verdictLines = doc.splitTextToSize(report.verdict || '', pageW - 40);
    doc.text(verdictLines, 20, y);
    y += verdictLines.length * 5 + 10;

    if (code) {
      doc.addPage();
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(79, 70, 229);
      doc.text('Your Code Submission', 20, 20);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(40, 40, 40);
      const codeLines = doc.splitTextToSize(code, pageW - 40);
      doc.text(codeLines, 20, 30);
    }

    doc.save(`MockInterview_${problem?.title?.replace(/\s/g, '_') || 'Report'}.pdf`);
    toast.success('Report downloaded!');
  };

  const resetInterview = () => {
    setPhase('setup');
    setMessages([]);
    setCode('');
    setReport(null);
    setElapsed(0);
    setHintUsed(0);
    setIsBotTyping(false);
  };

  // ── RENDER: Setup ────────────────────────────────────────────────────────────
  if (phase === 'setup') {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'} flex flex-col`}>
        {/* Header */}
        <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b px-6 py-4 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-500 to-purple-600 flex items-center justify-center shadow">
              <Brain className="text-white" size={18} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 dark:text-white">AI Mock Interview</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Practice with a real AI-powered technical interviewer</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Setup Form */}
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-2xl space-y-8">
            {/* Hero */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-violet-500 to-purple-600 shadow-2xl shadow-violet-500/30 mb-5">
                <Brain className="text-white" size={36} />
              </div>
              <h2 className="text-4xl font-black text-slate-800 dark:text-white">Mock Interview</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Configure your session and face the AI interviewer</p>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3">Difficulty Level</label>
              <div className="grid grid-cols-3 gap-3">
                {DIFFICULTIES.map(d => {
                  const colors = {
                    emerald: config.difficulty === d.id
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-500/20'
                      : 'border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20',
                    amber: config.difficulty === d.id
                      ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20'
                      : 'border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20',
                    rose: config.difficulty === d.id
                      ? 'bg-rose-600 text-white border-rose-600 shadow-lg shadow-rose-500/20'
                      : 'border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20',
                  };
                  return (
                    <button
                      key={d.id}
                      onClick={() => setConfig({ ...config, difficulty: d.id })}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${colors[d.color]}`}
                    >
                      <div className="font-black text-lg">{d.label}</div>
                      <div className="text-xs mt-1 opacity-80">{d.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Topic */}
            <div>
              <label className="block text-sm font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3">Topic Focus</label>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map(t => (
                  <button
                    key={t}
                    onClick={() => setConfig({ ...config, topic: t })}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${config.topic === t ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-indigo-700'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3">Programming Language</label>
              <div className="grid grid-cols-4 gap-3">
                {LANGUAGES.map(l => (
                  <button
                    key={l.value}
                    onClick={() => setConfig({ ...config, language: l.value })}
                    className={`py-3 rounded-xl font-bold text-sm transition-all ${config.language === l.value ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-indigo-600'}`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-5">
              <h3 className="font-bold text-indigo-700 dark:text-indigo-400 flex items-center gap-2 mb-2">
                <BookOpen size={16} /> What to Expect
              </h3>
              <ul className="space-y-1.5 text-sm text-indigo-800 dark:text-indigo-300">
                <li className="flex items-center gap-2"><CheckCircle2 size={13} /> Real-time AI conversation with your interviewer</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={13} /> Live Monaco code editor on the right</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={13} /> Optional hints (affects final score)</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={13} /> Detailed report card at the end</li>
              </ul>
            </div>

            {/* Start */}
            <button
              onClick={startInterview}
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-black text-xl shadow-2xl shadow-violet-500/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
            >
              <Play className="fill-current" size={22} />
              Start Interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── RENDER: Report ───────────────────────────────────────────────────────────
  if (phase === 'report') {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b px-6 py-4 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-500 to-purple-600 flex items-center justify-center">
              <Trophy className="text-white" size={18} />
            </div>
            <h1 className="text-lg font-black text-slate-800 dark:text-white">Interview Complete</h1>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button onClick={() => navigate('/dashboard')} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
              Dashboard
            </button>
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-6 py-8">
          <ReportCard report={report} onRestart={resetInterview} onDownload={downloadReport} />
        </div>
      </div>
    );
  }

  // ── RENDER: Interview ────────────────────────────────────────────────────────
  return (
    <div className={`h-screen flex flex-col ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* Header */}
      <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b px-6 py-3 flex items-center justify-between flex-shrink-0 z-10`}>
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-500 to-purple-600 flex items-center justify-center">
            <Brain className="text-white" size={16} />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 dark:text-white">{problem?.title}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${config.difficulty === 'easy' ? 'bg-emerald-100 text-emerald-700' : config.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                {config.difficulty.toUpperCase()}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{config.language}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Timer */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-sm ${elapsed > 3600 ? 'bg-rose-100 text-rose-700' : elapsed > 2400 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'}`}>
            <Clock size={14} />
            {formatTime(elapsed)}
          </div>

          {/* Hints */}
          <div className="relative">
            <button
              onClick={() => setShowHints(!showHints)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 font-bold text-sm hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors"
            >
              <Lightbulb size={14} /> Hints ({hintUsed} used)
            </button>
            {showHints && problem?.hints && (
              <div className={`absolute top-full right-0 mt-2 w-80 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border rounded-xl shadow-xl z-50 overflow-hidden`}>
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-700 dark:text-slate-300">Available Hints</span>
                  <button onClick={() => setShowHints(false)} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
                </div>
                {problem.hints.map((hint, i) => (
                  <button
                    key={i}
                    onClick={() => useHint(hint)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border-b border-slate-50 dark:border-slate-700 last:border-0"
                  >
                    <div className="flex items-start gap-2">
                      <Lightbulb size={14} className="text-yellow-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Hint {i + 1}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{hint}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <ThemeToggle />

          <button
            onClick={submitSolution}
            disabled={isGeneratingReport}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-sm shadow-lg shadow-purple-500/20 hover:-translate-y-0.5 transition-all disabled:opacity-60"
          >
            {isGeneratingReport ? <><Loader2 size={14} className="animate-spin" /> Analyzing...</> : <><CheckCircle2 size={14} /> Submit Solution</>}
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Problem + Chat */}
        <div className="w-[420px] flex flex-col border-r border-slate-200 dark:border-slate-700 overflow-hidden flex-shrink-0">
          {/* Problem Description */}
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} border-b border-slate-200 dark:border-slate-700 overflow-y-auto`} style={{ maxHeight: '45%' }}>
            <div className="p-4">
              <h2 className="font-black text-slate-800 dark:text-white text-base mb-1">{problem?.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{problem?.description}</p>

              {/* Examples */}
              {problem?.examples && (
                <div className="mt-4 space-y-3">
                  <h4 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">Examples</h4>
                  {problem.examples.map((ex, i) => (
                    <div key={i} className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-xs font-mono">
                      <div className="text-slate-600 dark:text-slate-300"><span className="font-bold text-indigo-600">Input:</span> {ex.input}</div>
                      <div className="text-slate-600 dark:text-slate-300 mt-1"><span className="font-bold text-emerald-600">Output:</span> {ex.output}</div>
                      {ex.explanation && <div className="text-slate-500 dark:text-slate-400 mt-1">{ex.explanation}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Constraints */}
              {problem?.constraints && (
                <div className="mt-4">
                  <h4 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Constraints</h4>
                  <ul className="space-y-1">
                    {problem.constraints.map((c, i) => (
                      <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">
                        <span className="text-indigo-400 mt-0.5">•</span> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {problem?.followUp && (
                <div className="mt-4 bg-violet-50 dark:bg-violet-900/20 rounded-xl p-3 border border-violet-200 dark:border-violet-800">
                  <p className="text-xs text-violet-700 dark:text-violet-400 font-bold">Follow-up: {problem.followUp}</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat */}
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-900">
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 bg-white dark:bg-slate-800">
              <MessageSquare size={14} className="text-indigo-500" />
              <span className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">AI Interviewer Chat</span>
              {isBotTyping && (
                <span className="ml-auto text-[10px] text-slate-400 font-medium animate-pulse">typing...</span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg, i) => (
                <ChatMsg key={i} msg={msg} isLatest={i === messages.length - 1} />
              ))}
              {isBotTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                    <div className="flex gap-1 items-center">
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Share your approach or ask a question..."
                  disabled={isBotTyping}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all disabled:opacity-60"
                />
                <button
                  onClick={sendMessage}
                  disabled={isBotTyping || !userInput.trim()}
                  className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-colors disabled:opacity-40 shadow"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Code Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border-b px-4 py-2 flex items-center gap-3`}>
            <Code2 size={14} className="text-indigo-500" />
            <span className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">Code Editor</span>
            <span className="ml-auto text-[10px] text-slate-400 font-medium">Ctrl+Enter to submit</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={config.language}
              value={code}
              onChange={v => setCode(v || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                padding: { top: 16 },
                glyphMargin: false,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockInterview;
