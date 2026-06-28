import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { submissionAPI } from '../services/api';
import { getPhase2DashboardData } from '../services/mockData';
import {
  Code2, LayoutDashboard, TrendingUp, Loader2, Play, Trophy, Users,
  Briefcase, Brain, Zap, History, Settings, LogOut, ChevronDown,
  User, FileText, Bell, Star, X, Swords, BarChart2, Map, GitBranch,
  MessageSquare, Layout, Activity, Maximize2, Minimize2
} from 'lucide-react';
import NotificationCenter from '../components/gamification/NotificationCenter';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import OverviewTab from '../components/dashboard/OverviewTab';
import HistoryTab from '../components/dashboard/HistoryTab';
import SolutionsTab from '../components/dashboard/SolutionsTab';
import MediaLinksTab from '../components/dashboard/MediaLinksTab';
import ProgressTab from '../components/dashboard/ProgressTab';
import PortfolioTab from '../components/dashboard/PortfolioTab';
import Leaderboard from './Leaderboard';
import StudyGroups from './StudyGroups';
import ContestsTab from '../components/dashboard/ContestsTab';
import CodeReviewHub from '../components/dashboard/CodeReviewHub';
import AnalyticsTab from '../components/dashboard/AnalyticsTab';
import LearningRoadmap from '../components/dashboard/LearningRoadmap';
import DailyQuests from '../components/dashboard/DailyQuests';
import SkillTree from '../components/dashboard/SkillTree';
import PairMatch from '../components/dashboard/PairMatch';
import DevLog from '../components/dashboard/DevLog';
import SystemDesignBoard from '../components/dashboard/SystemDesignBoard';
import BehavioralCoach from '../components/dashboard/BehavioralCoach';
import AlgorithmVisualizer from '../components/dashboard/AlgorithmVisualizer';
import DebugChallenges from '../components/dashboard/DebugChallenges';
import CodeGolfArena from '../components/dashboard/CodeGolfArena';
import FlashcardsTab from '../components/dashboard/FlashcardsTab';
import ConceptMapTab from '../components/dashboard/ConceptMapTab';
import SmartRecommender from '../components/dashboard/SmartRecommender';
import CSQuizArena from '../components/dashboard/CSQuizArena';
import StoryMode from '../components/dashboard/StoryMode';
import ComplexityAnalyser from '../components/dashboard/ComplexityAnalyser';
import PRReviewSim from '../components/dashboard/PRReviewSim';
import ProjectChallenges from '../components/dashboard/ProjectChallenges';
import TeamContestsTab from '../components/dashboard/TeamContestsTab';
import MentorMatch from '../components/dashboard/MentorMatch';
import WeeklyReport from '../components/dashboard/WeeklyReport';
import SolutionPosts from '../components/dashboard/SolutionPosts';
import StreakPowerUps from '../components/dashboard/StreakPowerUps';
import TestCaseGen from '../components/dashboard/TestCaseGen';

/* ── Tab config ─────────────────────────────────────────────── */
const TABS = [
  { id: 'overview',    label: 'Overview',    icon: LayoutDashboard },
  { id: 'analytics',  label: 'Analytics',   icon: BarChart2 },
  { id: 'roadmap',    label: 'Roadmap',     icon: Map },
  { id: 'skilltree',   label: 'Skill Tree',  icon: GitBranch },
  { id: 'feed',        label: 'Tech Feed',   icon: MessageSquare },
  { id: 'daily',       label: 'Daily',       icon: Zap },
  { id: 'pair',        label: 'Pair Match',  icon: Users },
  { id: 'reviews',     label: 'Peer Review', icon: Star },
  { id: 'leaderboard', label: 'Rankings',    icon: Trophy },
  { id: 'design',      label: 'Design Lab',  icon: Layout },
  { id: 'coach',       label: 'AI Coach',    icon: Brain },
  { id: 'portfolio',   label: 'Portfolio',   icon: Briefcase },
  { id: 'contests',    label: 'Contests',    icon: Swords },
  { id: 'algovis',     label: 'Algo Viz',    icon: TrendingUp },
  { id: 'debug',       label: 'Debug',       icon: Activity },
  { id: 'golf',        label: 'Code Golf',   icon: Zap },
  { id: 'flashcards',  label: 'Flashcards',  icon: Brain },
  { id: 'conceptmap',  label: 'Concepts',    icon: Map },
  { id: 'recommender', label: 'Recommend',   icon: Star },
  { id: 'quiz',        label: 'CS Quiz',     icon: FileText },
  { id: 'story',       label: 'Story Mode',  icon: Layout },
  { id: 'complexity',  label: 'Complexity',  icon: TrendingUp },
  { id: 'prreview',    label: 'PR Review',   icon: GitBranch },
  { id: 'projects',    label: 'Projects',    icon: Briefcase },
  { id: 'teamcontest', label: 'Team Contest',icon: Users },
  { id: 'mentor',      label: 'Mentors',     icon: Users },
  { id: 'weeklyreport',label: 'Report',      icon: BarChart2 },
];

const PRIMARY_TAB_IDS = ['overview', 'analytics', 'roadmap', 'skilltree', 'feed', 'leaderboard', 'portfolio'];
const PRIMARY_TABS = TABS.filter(tab => PRIMARY_TAB_IDS.includes(tab.id));
const SECONDARY_TABS = TABS.filter(tab => !PRIMARY_TAB_IDS.includes(tab.id));


/* ── Skeleton Loader ─────────────────────────────────────────── */
const TabSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 animate-pulse" />)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="h-64 bg-white dark:bg-slate-800 rounded-xl animate-pulse" />
      <div className="h-64 bg-white dark:bg-slate-800 rounded-xl lg:col-span-2 animate-pulse" />
    </div>
  </div>
);

/* ── User Profile Dropdown ───────────────────────────────────── */
const UserDropdown = ({ user, onNavigateToHistory, onNavigateToTab, navigate, logout }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const menuItems = [
    {
      label: 'My Profile',
      icon: User,
      action: () => { navigate('/settings'); setOpen(false); },
      desc: user?.email || ''
    },
    {
      label: 'Submission History',
      icon: History,
      action: () => { onNavigateToHistory(null); setOpen(false); },
      desc: 'View all your past evaluations'
    },
    {
      label: 'My Portfolio',
      icon: Briefcase,
      action: () => { onNavigateToTab('portfolio'); setOpen(false); },
      desc: 'Generate & download your resume'
    },
    {
      label: 'Settings',
      icon: Settings,
      action: () => { navigate('/settings'); setOpen(false); },
      desc: 'Preferences, security & notifications'
    },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors group"
        aria-label="User menu"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-purple-500 text-white font-bold flex items-center justify-center text-sm shadow-sm ring-2 ring-white dark:ring-slate-800">
          {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
        </div>
        <div className="hidden md:block text-left">
          <div className="text-sm font-bold text-gray-900 dark:text-white leading-tight max-w-[100px] truncate">{user?.name || 'User'}</div>
          <div className="text-[10px] text-gray-500 dark:text-slate-400 leading-tight">Developer</div>
        </div>
        <ChevronDown size={14} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border-b border-gray-100 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-500 to-purple-500 text-white font-black flex items-center justify-center text-xl shadow-lg">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">{user?.name}</div>
                  <div className="text-xs text-gray-500 dark:text-slate-400 truncate max-w-[180px]">{user?.email}</div>
                  <div className="mt-1">
                    <span className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                      {user?.level || 'Beginner'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="p-2">
              {menuItems.map((item) => (
                <button
                  key={item.label}
                  onClick={item.action}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-left group"
                >
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 transition-colors">
                    <item.icon size={15} className="text-gray-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-gray-700 dark:text-slate-200">{item.label}</div>
                    {item.desc && <div className="text-[10px] text-gray-400 dark:text-slate-500 truncate">{item.desc}</div>}
                  </div>
                </button>
              ))}
            </div>

            {/* Divider + Logout */}
            <div className="px-2 pb-2 border-t border-gray-100 dark:border-slate-700 pt-2">
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
                  <LogOut size={15} className="text-red-500" />
                </div>
                <span className="text-sm font-semibold text-red-600 dark:text-red-400">Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── More Features Dropdown Component ────────────────────────── */
const MoreFeaturesDropdown = ({ secondaryTabs, activeTab, setActiveTab }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isActive = secondaryTabs.some(t => t.id === activeTab);
  const activeSecondaryTab = secondaryTabs.find(t => t.id === activeTab);

  return (
    <div className="relative flex-shrink-0" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`
          px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 flex-shrink-0 whitespace-nowrap border border-transparent
          ${isActive 
            ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300 shadow-sm border-primary-200 dark:border-primary-800' 
            : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700'}
        `}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {activeSecondaryTab ? (
          <>
            <activeSecondaryTab.icon className="w-4.5 h-4.5 flex-shrink-0 text-primary-500" />
            <span>{activeSecondaryTab.label}</span>
          </>
        ) : (
          <>
            <LayoutDashboard className="w-4.5 h-4.5 flex-shrink-0" />
            <span>More Features</span>
          </>
        )}
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 mt-2 w-[440px] max-h-[420px] overflow-y-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 z-50 p-3 scrollbar-thin scrollbar-thumb-slate-700"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {secondaryTabs.map((tab) => {
                const isTabActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setOpen(false);
                    }}
                    className={`
                      flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all text-xs font-semibold w-full
                      ${isTabActive
                        ? 'bg-primary-500 text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-50 dark:text-slate-200 dark:hover:bg-slate-700/60'}
                    `}
                  >
                    <tab.icon className={`w-4 h-4 flex-shrink-0 ${isTabActive ? 'text-white' : 'text-slate-400 dark:text-slate-400'}`} />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Dashboard ──────────────────────────────────────────────── */
const Dashboard = () => {
  const [activeTab, setActiveTab]               = useState('overview');
  const [dashData, setDashData]                 = useState(null);
  const [allSubs, setAllSubs]                   = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState('');
  const [highlightedSubId, setHighlightedSubId] = useState(null);
  const [showHistory, setShowHistory]           = useState(false); // overlay for history
  const [wideLayout, setWideLayout]             = useState(() => {
    return localStorage.getItem('wideLayout') !== 'false';
  });

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  /* ── keyboard navigation ── */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
        if (!isInput) {
          if (showHistory) setShowHistory(false);
          else if (activeTab !== 'overview') setActiveTab('overview');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, showHistory]);

  /* ── fetch data ── */
  useEffect(() => {
    const load = async () => {
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 10000));
      try {
        setLoading(true);
        let liveData = null;
        try {
          // Wrap API call with timeout
          const res = await Promise.race([submissionAPI.getDashboard(), timeoutPromise]);
          if (res?.data?.overallStats) liveData = res.data;
        } catch (_) { }

        if (liveData) {
          const mock = await getPhase2DashboardData();
          setDashData({ ...mock.data, ...liveData });
          try {
            const hist = await submissionAPI.getHistory({ limit: 100 });
            const raw = hist?.data?.submissions ?? [];
            setAllSubs(raw.map((s, i, arr) => {
              const score = s.devScore?.overall ?? 0;
              const prevScore = arr[i + 1]?.devScore?.overall ?? null;
              return {
                id: s._id ?? s.id ?? `sub-${i}`,
                date: s.submittedAt ?? s.date ?? new Date().toISOString(),
                language: s.language ?? '—',
                score,
                codeQuality: s.aiEvaluation?.codeQuality?.score ?? s.devScore?.breakdown?.codeQuality ?? 0,
                security: s.aiEvaluation?.security?.score ?? s.devScore?.breakdown?.security ?? 0,
                performance: s.aiEvaluation
                  ? Math.round(((s.aiEvaluation.timeComplexity?.score ?? 0) + (s.aiEvaluation.spaceComplexity?.score ?? 0)) / 2)
                  : (s.devScore?.breakdown?.timeComplexity ?? 0),
                readability: s.aiEvaluation?.readability?.score ?? s.devScore?.breakdown?.readability ?? 0,
                scoreDelta: prevScore === null ? 0 : score - prevScore,
                feedback: s.aiEvaluation?.codeQuality?.feedback ?? '',
                code: s.code ?? '',
              };
            }));
          } catch (_) { }
        } else {
          const mock = await getPhase2DashboardData();
          setDashData(mock.data);
          setAllSubs(mock.data.allSubmissions ?? []);
        }
      } catch (err) {
        setError('Failed to load dashboard. Please refresh.');
        // Fallback to mock data on timeout
        const mock = await getPhase2DashboardData();
        setDashData(mock.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleNavigateToHistory = (subId) => {
    setHighlightedSubId(subId ?? null);
    setShowHistory(true);
  };

  const [sidebarOpen, setSidebarOpen] = useState(() => {
    return localStorage.getItem('sidebarOpen') !== 'false';
  });

  const toggleSidebar = () => {
    const next = !sidebarOpen;
    setSidebarOpen(next);
    localStorage.setItem('sidebarOpen', String(next));
  };

  /* ── full-page loader ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-primary-500 mx-auto" />
          <p className="text-gray-500 dark:text-slate-400 text-sm">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  /* ── Tab section groups ── */
  const TAB_GROUPS = [
    {
      label: 'Main',
      tabs: TABS.filter(t => ['overview','analytics','roadmap','skilltree','feed','leaderboard','portfolio'].includes(t.id)),
    },
    {
      label: 'Practice',
      tabs: TABS.filter(t => ['daily','pair','reviews','contests','debug','golf','algovis','complexity','prreview','projects','teamcontest'].includes(t.id)),
    },
    {
      label: 'Learn',
      tabs: TABS.filter(t => ['coach','design','flashcards','conceptmap','recommender','quiz','story','mentor'].includes(t.id)),
    },
    {
      label: 'Profile',
      tabs: TABS.filter(t => ['weeklyreport'].includes(t.id)),
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200 overflow-hidden">

      {/* ── History Slide-over Overlay ── */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setShowHistory(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 h-full w-full max-w-3xl bg-white dark:bg-slate-900 z-50 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                    <History size={16} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h2 className="text-lg font-black text-gray-900 dark:text-white">Submission History</h2>
                </div>
                <button
                  onClick={() => setShowHistory(false)}
                  className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <HistoryTab
                  submissions={allSubs}
                  initialSelectedId={highlightedSubId}
                  onClearHighlight={() => setHighlightedSubId(null)}
                  onBack={() => setShowHistory(false)}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Left Sidebar ── */}
      <motion.aside
        animate={{ width: sidebarOpen ? 220 : 60 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="flex-shrink-0 h-full bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col shadow-sm z-20 overflow-hidden"
      >
        {/* Sidebar Header: Logo + Toggle */}
        <div className="flex items-center justify-between px-3 h-16 border-b border-gray-100 dark:border-slate-700 flex-shrink-0">
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                onClick={() => setActiveTab('overview')}
                className="flex items-center gap-2 cursor-pointer group hover:opacity-80 transition-opacity"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
                  C
                </div>
                <span className="text-base font-bold text-gray-900 dark:text-white tracking-tight whitespace-nowrap">CodeMentor</span>
              </motion.div>
            )}
            {!sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveTab('overview')}
                className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md cursor-pointer"
              >
                C
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors flex-shrink-0"
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen
              ? <ChevronDown size={16} className="-rotate-90" />
              : <ChevronDown size={16} className="rotate-90" />
            }
          </button>
        </div>

        {/* Sidebar Nav Groups */}
        <nav className="flex-1 overflow-y-auto py-3 space-y-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
          {TAB_GROUPS.map(group => (
            <div key={group.label} className="mb-1">
              {sidebarOpen && (
                <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-slate-500 select-none">
                  {group.label}
                </p>
              )}
              {!sidebarOpen && <div className="h-px mx-3 bg-gray-100 dark:bg-slate-700 mb-1 mt-2" />}
              {group.tabs.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    title={tab.label}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mx-1 transition-all duration-150 text-left
                      ${sidebarOpen ? 'pr-3' : 'justify-center mx-auto'}
                      ${isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300 shadow-sm'
                        : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700'
                      }
                    `}
                    style={{ width: sidebarOpen ? 'calc(100% - 8px)' : '42px' }}
                  >
                    <tab.icon size={17} className="flex-shrink-0" />
                    {sidebarOpen && (
                      <span className="text-sm font-semibold whitespace-nowrap truncate">{tab.label}</span>
                    )}
                    {isActive && sidebarOpen && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Bottom: User + Sign Out */}
        <div className="border-t border-gray-100 dark:border-slate-700 p-3 flex-shrink-0">
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className={`w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left group ${!sidebarOpen ? 'justify-center' : ''}`}
            title="Sign Out"
          >
            <div className="w-7 h-7 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center flex-shrink-0">
              <LogOut size={14} className="text-red-500" />
            </div>
            {sidebarOpen && <span className="text-sm font-semibold text-red-600 dark:text-red-400">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* ── Right: Top bar + Content ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* ── Top Header ── */}
        <header className="h-16 px-4 sm:px-5 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between shadow-sm shrink-0 z-10 transition-colors duration-200">

          {/* Active Tab Title */}
          <div className="flex items-center gap-2">
            {(() => {
              const currentTab = TABS.find(t => t.id === activeTab);
              if (!currentTab) return null;
              return (
                <>
                  <currentTab.icon size={18} className="text-primary-500" />
                  <span className="text-base font-bold text-gray-800 dark:text-white">{currentTab.label}</span>
                </>
              );
            })()}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => {
                const nextVal = !wideLayout;
                setWideLayout(nextVal);
                localStorage.setItem('wideLayout', String(nextVal));
              }}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-600 dark:text-slate-300 transition-colors"
              title={wideLayout ? "Standard View" : "Enlarged View"}
            >
              {wideLayout ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <ThemeToggle />
            <NotificationCenter />

            {/* Quick action buttons */}
            <div className="hidden lg:flex items-center gap-2 border-l border-gray-200 dark:border-slate-700 pl-3 ml-1">
              <button
                onClick={() => navigate('/editor')}
                className="btn-primary !py-1.5 !px-3 text-sm font-semibold flex items-center gap-1.5 rounded-xl transition-all"
              >
                <Code2 className="w-4 h-4" /> Evaluate
              </button>
              <button
                onClick={() => navigate('/daily-challenge')}
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl !py-1.5 !px-3 font-semibold text-sm flex items-center gap-1.5 transition-all"
              >
                <Play className="fill-current w-4 h-4" /> Daily
              </button>
              <button
                onClick={() => navigate('/collab')}
                className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl !py-1.5 !px-3 font-semibold text-sm flex items-center gap-1.5 transition-all"
              >
                <GitBranch className="w-4 h-4" /> Collab
              </button>
              <button
                onClick={() => navigate('/mock-interview')}
                className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl !py-1.5 !px-3 font-semibold text-sm flex items-center gap-1.5 transition-all"
              >
                <Brain className="w-4 h-4" /> Interview
              </button>
              <button
                onClick={() => navigate('/whiteboard')}
                className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl !py-1.5 !px-3 font-semibold text-sm flex items-center gap-1.5 transition-all"
              >
                <Layout className="w-4 h-4" /> Whiteboard
              </button>
            </div>

            {/* User Profile Dropdown */}
            <div className="border-l border-gray-200 dark:border-slate-700 pl-3 ml-1">
              <UserDropdown
                user={user}
                onNavigateToHistory={handleNavigateToHistory}
                onNavigateToTab={(tab) => setActiveTab(tab)}
                navigate={navigate}
                logout={logout}
              />
            </div>
          </div>
        </header>

        {/* ── Main content ── */}
        <main className="flex-1 overflow-y-auto">
          <div className={`${wideLayout ? 'max-w-[1800px]' : 'max-w-[1280px]'} mx-auto px-4 sm:px-6 py-6 transition-all duration-300`}>
            {error && (
              <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                {error}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className="tab-container">
                  {activeTab === 'overview' && (
                    <OverviewTab
                      data={dashData}
                      onNavigateToEditor={() => navigate('/editor')}
                      onNavigateToTab={(tabId) => {
                        if (tabId === 'history') handleNavigateToHistory(null);
                        else setActiveTab(tabId);
                      }}
                      onNavigateToHistory={(subId) => handleNavigateToHistory(subId)}
                    />
                  )}
                  {activeTab === 'analytics' && <AnalyticsTab data={dashData} />}
                  {activeTab === 'roadmap' && <LearningRoadmap data={dashData} />}
                  {activeTab === 'progress' && <ProgressTab data={dashData} />}
                  {activeTab === 'leaderboard' && <Leaderboard isDashboard={true} />}
                  {activeTab === 'groups' && <StudyGroups />}
                  {activeTab === 'contests' && <ContestsTab />}
                  {activeTab === 'reviews' && <CodeReviewHub />}
                  {activeTab === 'solutions' && <SolutionsTab onBack={() => setActiveTab('overview')} />}
                  {activeTab === 'media' && <MediaLinksTab onBack={() => setActiveTab('overview')} />}
                  {activeTab === 'portfolio' && <PortfolioTab data={dashData} />}
                  {activeTab === 'daily' && <DailyQuests />}
                  {activeTab === 'skilltree' && <SkillTree />}
                  {activeTab === 'pair' && <PairMatch />}
                  {activeTab === 'feed' && <DevLog />}
                  {activeTab === 'design' && <SystemDesignBoard />}
                  {activeTab === 'coach' && <BehavioralCoach />}
                  {activeTab === 'algovis' && <AlgorithmVisualizer />}
                  {activeTab === 'debug' && <DebugChallenges />}
                  {activeTab === 'golf' && <CodeGolfArena />}
                  {activeTab === 'flashcards' && <FlashcardsTab />}
                  {activeTab === 'conceptmap' && <ConceptMapTab />}
                  {activeTab === 'recommender' && <SmartRecommender />}
                  {activeTab === 'quiz' && <CSQuizArena />}
                  {activeTab === 'story' && <StoryMode />}
                  {activeTab === 'complexity' && <ComplexityAnalyser />}
                  {activeTab === 'prreview' && <PRReviewSim />}
                  {activeTab === 'projects' && <ProjectChallenges />}
                  {activeTab === 'teamcontest' && <TeamContestsTab />}
                  {activeTab === 'mentor' && <MentorMatch />}
                  {activeTab === 'weeklyreport' && <WeeklyReport />}
                  {activeTab === 'posts' && <SolutionPosts />}
                  {activeTab === 'powerups' && <StreakPowerUps />}
                  {activeTab === 'testgen' && <TestCaseGen />}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

