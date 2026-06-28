import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import FloatingCode from '../components/FloatingCode';
const HeroCanvas  = lazy(() => import('../components/three/HeroCanvas'));
const CodeDNA     = lazy(() => import('../components/three/CodeDNA'));
const DataFlow3D  = lazy(() => import('../components/three/DataFlow3D'));

/* ─────────────────────────────────────────────
   Tiny utility: count-up hook
───────────────────────────────────────────── */
function useCountUp(target, duration = 2000, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setValue(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

/* ─────────────────────────────────────────────
   Intersection Observer Hook
───────────────────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); obs.disconnect(); }
    }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/* ─────────────────────────────────────────────
   Static Data
───────────────────────────────────────────── */
const FEATURES = [
  { icon: '🤖', title: 'AI Code Review', desc: 'Multi-dimensional analysis covering quality, security, performance, and readability — in seconds.' },
  { icon: '📊', title: 'Skill Scoring', desc: 'Dynamic DevScore that reflects real capability, not just pass/fail test results.' },
  { icon: '🗺️', title: 'Learning Paths', desc: 'Personalized roadmaps that adapt as you improve, built around your weakest skills.' },
  { icon: '🏆', title: 'Gamification', desc: 'Badges, streaks, XP, and ranks that make improvement feel like leveling up.' },
  { icon: '👥', title: 'Community', desc: 'Collaborate, compete, and share solutions with a global community of developers.' },
  { icon: '🏢', title: 'Hiring Dashboard', desc: 'Companies get data-driven candidate profiles — not just resumes, but proven skill metrics.' },
];

const STEPS = [
  { icon: '✍️', label: 'Write or upload code' },
  { icon: '🤖', label: 'AI evaluates logic, efficiency & quality' },
  { icon: '📋', label: 'Receive personalized feedback' },
  { icon: '📈', label: 'Track progress with gamification' },
  { icon: '🚀', label: 'Compete, collaborate & grow' },
];

const USER_TYPES = [
  { emoji: '🎓', type: 'Students', tagline: 'Learn with guided AI feedback', desc: 'Get instant feedback on your code, understand mistakes deeply, and follow AI-curated learning paths tailored to your level.', color: 'from-blue-500 to-cyan-400' },
  { emoji: '💼', type: 'Job Seekers', tagline: 'Prepare with real assessments', desc: 'Practice company-style evaluations, benchmark yourself against peers, and walk into interviews with proven, validated skills.', color: 'from-violet-500 to-purple-400' },
  { emoji: '👨‍💻', type: 'Developers', tagline: 'Benchmark and improve skills', desc: "Track your craft over time. Identify blind spots, celebrate wins, and never stop growing — no matter how senior you are.", color: 'from-emerald-500 to-teal-400' },
  { emoji: '🏢', type: 'Companies', tagline: 'Hire using data-driven insights', desc: 'Move beyond resumes. Evaluate candidates with real code metrics, reduce hiring time, and build stronger engineering teams.', color: 'from-orange-500 to-amber-400' },
];

const CODING_CHALLENGES = [
  {
    id: 1,
    title: 'Two Sum',
    desc: 'Given an array of integers and a target, return indices of two numbers that add up to the target.',
    difficulty: 'Easy',
    lang: 'Python',
    xp: 50,
    tags: ['Arrays', 'Hash Map'],
    solvers: 18420,
    icon: '🧩',
  },
  {
    id: 2,
    title: 'Merge K Sorted Lists',
    desc: 'Merge k sorted linked lists and return it as one sorted list.',
    difficulty: 'Hard',
    lang: 'Java',
    xp: 300,
    tags: ['Linked List', 'Heap'],
    solvers: 3210,
    icon: '🔗',
  },
  {
    id: 3,
    title: 'LRU Cache',
    desc: 'Design a data structure that follows the Least Recently Used (LRU) cache eviction policy.',
    difficulty: 'Medium',
    lang: 'C++',
    xp: 150,
    tags: ['Design', 'Hash Map', 'DLL'],
    solvers: 7840,
    icon: '💾',
  },
  {
    id: 4,
    title: 'Valid Parentheses',
    desc: 'Given a string of brackets, determine if the string is valid using a stack.',
    difficulty: 'Easy',
    lang: 'JavaScript',
    xp: 50,
    tags: ['Stack', 'String'],
    solvers: 22100,
    icon: '🔐',
  },
  {
    id: 5,
    title: 'Word Ladder',
    desc: 'Find the shortest transformation sequence from beginWord to endWord, changing one letter at a time.',
    difficulty: 'Hard',
    lang: 'Python',
    xp: 300,
    tags: ['BFS', 'Graph', 'String'],
    solvers: 2890,
    icon: '🪜',
  },
  {
    id: 6,
    title: 'Binary Tree Level Order',
    desc: 'Return the level-order traversal of a binary tree\'s nodes\' values (left to right, level by level).',
    difficulty: 'Medium',
    lang: 'TypeScript',
    xp: 150,
    tags: ['BFS', 'Tree'],
    solvers: 11340,
    icon: '🌳',
  },
  {
    id: 7,
    title: 'Longest Palindromic Substring',
    desc: 'Given a string, find the longest palindromic substring using dynamic programming.',
    difficulty: 'Medium',
    lang: 'Go',
    xp: 150,
    tags: ['DP', 'String'],
    solvers: 9500,
    icon: '🔁',
  },
  {
    id: 8,
    title: 'N-Queens Problem',
    desc: 'Place N queens on an N×N board such that no two queens attack each other. Return all distinct solutions.',
    difficulty: 'Hard',
    lang: 'Rust',
    xp: 350,
    tags: ['Backtracking', 'Recursion'],
    solvers: 1760,
    icon: '♛',
  },
];

const DIFF_COLORS = {
  Easy:   { bg: 'rgba(74,222,128,.15)', border: 'rgba(74,222,128,.4)',  text: '#4ade80' },
  Medium: { bg: 'rgba(251,191,36,.12)', border: 'rgba(251,191,36,.4)',  text: '#fbbf24' },
  Hard:   { bg: 'rgba(239,68,68,.12)',  border: 'rgba(239,68,68,.4)',   text: '#f87171' },
};

const LANG_COLORS = {
  Python:     '#3776ab',
  JavaScript: '#f7df1e',
  TypeScript: '#3178c6',
  Java:       '#ed8b00',
  'C++':      '#00599c',
  Go:         '#00add8',
  Rust:       '#dea584',
};

const LEADERBOARD_WEEKLY = [
  { rank: 1, name: 'Mei Lin',       score: 1480, lang: 'Python',     badge: '🥇', streak: 7,  trend: '+480' },
  { rank: 2, name: 'Carlos Reyes',  score: 1360, lang: 'JavaScript', badge: '🥈', streak: 6,  trend: '+390' },
  { rank: 3, name: 'Ananya Iyer',   score: 1210, lang: 'Java',       badge: '🥉', streak: 7,  trend: '+310' },
  { rank: 4, name: 'Tom Fischer',   score: 1090, lang: 'Go',         badge: '⭐', streak: 5,  trend: '+200' },
  { rank: 5, name: 'Aisha Kamara',  score:  980, lang: 'Rust',       badge: '⭐', streak: 4,  trend: '+140' },
];

const LEADERBOARD_MONTHLY = [
  { rank: 1, name: 'Hiroshi Tanaka', score: 5920, lang: 'TypeScript', badge: '🥇', streak: 28, trend: '+920' },
  { rank: 2, name: 'Elena Volkov',   score: 5640, lang: 'C++',        badge: '🥈', streak: 24, trend: '+740' },
  { rank: 3, name: 'Samuel Osei',    score: 5310, lang: 'Python',     badge: '🥉', streak: 19, trend: '+610' },
  { rank: 4, name: 'Sofia Chen',     score: 4980, lang: 'Python',     badge: '⭐', streak: 15, trend: '+430' },
  { rank: 5, name: 'Lucas Rivera',   score: 4700, lang: 'Go',         badge: '⭐', streak: 12, trend: '+280' },
];

const LEADERBOARD_GLOBAL = [
  { rank: 1, name: 'Aryan Mehta',   score: 9840, lang: 'Rust',       badge: '🥇', streak: 42, trend: '+340' },
  { rank: 2, name: 'Sofia Chen',    score: 9610, lang: 'Python',     badge: '🥈', streak: 38, trend: '+210' },
  { rank: 3, name: 'Lucas Rivera',  score: 9420, lang: 'Go',         badge: '🥉', streak: 31, trend: '+180' },
  { rank: 4, name: 'Priya Nair',    score: 9150, lang: 'TypeScript', badge: '⭐', streak: 27, trend: '+95'  },
  { rank: 5, name: 'James Okafor',  score: 8990, lang: 'C++',        badge: '⭐', streak: 24, trend: '+60'  },
];

const LEADERBOARD_MAP = {
  weekly:  LEADERBOARD_WEEKLY,
  monthly: LEADERBOARD_MONTHLY,
  global:  LEADERBOARD_GLOBAL,
};

/* ─────────────────────────────────────────────
   Challenges Section Component
───────────────────────────────────────────── */
function ChallengesSection({ navigate, theme }) {
  const [filter, setFilter] = useState('All');
  const [hoveredId, setHoveredId] = useState(null);

  const filters = ['All', 'Easy', 'Medium', 'Hard'];
  const visible = filter === 'All'
    ? CODING_CHALLENGES
    : CODING_CHALLENGES.filter(c => c.difficulty === filter);

  return (
    <section
      id="challenges"
      className="section"
      style={{
        background: theme === 'dark'
          ? 'rgba(99,102,241,.03)'
          : 'rgba(224,231,255,0.35)',
        borderTop: '1px solid rgba(99,102,241,.1)',
        borderBottom: '1px solid rgba(99,102,241,.1)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient glow orbs */}
      <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, background: 'radial-gradient(circle, rgba(139,92,246,.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -60, left: -60, width: 260, height: 260, background: 'radial-gradient(circle, rgba(6,182,212,.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="section-tag">Practice</div>
          <h2 className="section-title">
            Today's <span className="glow-text">Coding Challenges</span>
          </h2>
          <p className="section-sub" style={{ margin: '0 auto 36px', color: theme === 'dark' ? '#94a3b8' : '#475569' }}>
            Solve real interview-grade problems. Earn XP, climb the leaderboard, and unlock badges.
          </p>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {filters.map(f => {
              const dc = DIFF_COLORS[f];
              const isActive = filter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '9px 22px',
                    borderRadius: 100,
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all .25s',
                    border: isActive
                      ? (f === 'All' ? '1px solid rgba(99,102,241,.6)' : `1px solid ${dc?.border}`)
                      : '1px solid rgba(255,255,255,.08)',
                    background: isActive
                      ? (f === 'All' ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : dc?.bg)
                      : 'rgba(255,255,255,.04)',
                    color: isActive
                      ? (f === 'All' ? '#fff' : dc?.text)
                      : '#8892b0',
                    boxShadow: isActive ? `0 0 20px ${f === 'All' ? 'rgba(99,102,241,.3)' : dc?.border}` : 'none',
                  }}
                >
                  {f === 'Easy' ? '🟢' : f === 'Medium' ? '🟡' : f === 'Hard' ? '🔴' : '⚡'} {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Challenge grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 20,
            marginBottom: 48,
          }}
        >
          {visible.map(ch => {
            const dc = DIFF_COLORS[ch.difficulty];
            const isHov = hoveredId === ch.id;
            return (
              <div
                key={ch.id}
                className="card"
                onMouseEnter={() => setHoveredId(ch.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  padding: '24px',
                  transition: 'all .3s cubic-bezier(.4,0,.2,1)',
                  transform: isHov ? 'translateY(-8px)' : 'translateY(0)',
                  boxShadow: isHov
                    ? `0 24px 60px rgba(99,102,241,.18), 0 0 0 1px rgba(99,102,241,.25)`
                    : '0 4px 20px rgba(99,102,241,.06)',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  background: theme === 'dark'
                    ? 'rgba(22,27,40,0.85)'
                    : 'rgba(255,255,255,0.92)',
                }}
                onClick={() => navigate('/register')}
              >
                {/* Top accent line */}
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                  background: `linear-gradient(90deg, ${dc.text}, transparent)`,
                  opacity: isHov ? 1 : 0.4,
                  transition: 'opacity .3s',
                }} />

                {/* Icon + difficulty */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: 'rgba(99,102,241,.1)',
                    border: '1px solid rgba(99,102,241,.18)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    transition: 'transform .3s',
                    transform: isHov ? 'scale(1.12)' : 'scale(1)',
                  }}>
                    {ch.icon}
                  </div>
                  <div style={{
                    padding: '4px 12px',
                    borderRadius: 100,
                    background: dc.bg,
                    border: `1px solid ${dc.border}`,
                    color: dc.text,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: .5,
                  }}>
                    {ch.difficulty}
                  </div>
                </div>

                {/* Title + desc */}
                <h3 style={{
                  fontSize: 16,
                  fontWeight: 800,
                  marginBottom: 8,
                  color: theme === 'dark' ? '#e2e8f0' : '#1e293b',
                  lineHeight: 1.3,
                }}>
                  {ch.title}
                </h3>
                <p style={{
                  fontSize: 13,
                  color: theme === 'dark' ? '#64748b' : '#475569',
                  lineHeight: 1.65,
                  marginBottom: 16,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}>
                  {ch.desc}
                </p>

                {/* Tags */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                  {ch.tags.map(tag => (
                    <span key={tag} style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: '3px 9px',
                      borderRadius: 6,
                      background: 'rgba(99,102,241,.1)',
                      color: '#818cf8',
                      border: '1px solid rgba(99,102,241,.15)',
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Meta row */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 14,
                  borderTop: '1px solid rgba(99,102,241,.1)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* Language dot */}
                    <div style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: LANG_COLORS[ch.lang] || '#888',
                      boxShadow: `0 0 6px ${LANG_COLORS[ch.lang] || '#888'}`,
                      flexShrink: 0,
                    }} />
                    <span style={{ fontSize: 12, color: theme === 'dark' ? '#8892b0' : '#64748b', fontWeight: 500 }}>{ch.lang}</span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>· 👥 {ch.solvers.toLocaleString()}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#fbbf24',
                  }}>
                    ⚡ +{ch.xp} XP
                  </div>
                </div>

                {/* Hover overlay CTA */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, transparent 60%, rgba(99,102,241,.12) 100%)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-end',
                  padding: 16,
                  opacity: isHov ? 1 : 0,
                  transition: 'opacity .25s',
                  pointerEvents: 'none',
                }}>
                  <span style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#a5b4fc',
                    background: 'rgba(99,102,241,.18)',
                    border: '1px solid rgba(99,102,241,.3)',
                    borderRadius: 8,
                    padding: '6px 14px',
                  }}>
                    Solve → 
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Stats bar + CTA */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
          padding: '24px 32px',
          background: theme === 'dark' ? 'rgba(99,102,241,.07)' : 'rgba(99,102,241,.06)',
          border: '1px solid rgba(99,102,241,.15)',
          borderRadius: 18,
        }}>
          <div style={{ display: 'flex', gap: 36, flexWrap: 'wrap' }}>
            {[
              { label: 'Total Challenges', val: '1,400+' },
              { label: 'Languages', val: '12' },
              { label: 'New Today', val: '8' },
              { label: 'Avg. Completion', val: '63%' },
            ].map(({ label, val }) => (
              <div key={label}>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#a5b4fc' }}>{val}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
          <button
            className="glow-btn"
            style={{ fontSize: 15, padding: '13px 32px' }}
            onClick={() => navigate('/register')}
          >
            🧩 View All Challenges →
          </button>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [lbFilter, setLbFilter] = useState('global');
  const [statsRef, statsInView] = useInView();

  const devCount = useCountUp(84000, 2200, statsInView);
  const evalCount = useCountUp(3200000, 2200, statsInView);
  const hireCount = useCountUp(1400, 2200, statsInView);

  return (
    <div style={{
      background: theme === 'dark' ? '#0d1117' : '#f0f4ff',
      color: theme === 'dark' ? '#e2e8f0' : '#1e293b',
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      overflowX: 'hidden',
      position: 'relative',
      zIndex: 1,
      transition: 'background-color 0.3s ease, color 0.3s ease',
    }}>

      {/* ── Floating code/math snippets — scoped to Landing page ── */}
      <FloatingCode theme={theme} />

      {/* ── Google Font ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        .glow-text {
          background: linear-gradient(135deg, #4f46e5, #7c3aed, #0ea5e9);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .glow-btn {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border: none;
          color: #fff;
          padding: 14px 32px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          transition: all .25s;
          box-shadow: 0 0 30px rgba(99,102,241,.4);
          position: relative;
          overflow: hidden;
        }
        .glow-btn:hover { transform: translateY(-2px); box-shadow: 0 0 50px rgba(99,102,241,.65); }
        .glow-btn::after { content:''; position:absolute; inset:0; background:rgba(255,255,255,.08); opacity:0; transition:.2s; }
        .glow-btn:hover::after { opacity:1; }

        .ghost-btn {
          background: white;
          border: 1.5px solid rgba(99,102,241,.35);
          color: #4f46e5;
          padding: 13px 28px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 15px;
          cursor: pointer;
          transition: all .25s;
          box-shadow: 0 2px 8px rgba(99,102,241,.1);
        }
        .ghost-btn:hover { border-color: #6366f1; background: rgba(99,102,241,.06); transform: translateY(-1px); }

        .section { padding: 100px 0; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
        .section-tag { font-size: 12px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: #6366f1; margin-bottom: 14px; }
        .section-title { font-size: clamp(28px, 4vw, 44px); font-weight: 800; line-height: 1.15; margin-bottom: 18px; }
        .section-sub { font-size: 17px; line-height: 1.7; max-width: 600px; }

        .card {
          background: var(--card-bg, rgba(255,255,255,0.85));
          border: 1px solid var(--card-border, rgba(99,102,241,.15));
          border-radius: 20px;
          backdrop-filter: blur(12px);
          box-shadow: 0 4px 24px rgba(99,102,241,.07);
        }
        .card:hover { border-color: rgba(99,102,241,.4); box-shadow: 0 8px 40px rgba(99,102,241,.14); }

        /* Floating orbs */
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
          opacity: .18;
        }

        /* Animations */
        @keyframes float {
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes pulse-glow {
          0%,100% { box-shadow: 0 0 20px rgba(99,102,241,.3); }
          50% { box-shadow: 0 0 60px rgba(99,102,241,.6); }
        }
        @keyframes slide-up {
          from { opacity:0; transform: translateY(30px); }
          to   { opacity:1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-slow { animation: float 9s ease-in-out infinite; }
        .animate-slide-up { animation: slide-up .6s ease forwards; }

        /* Code highlight */
        .code-block {
          background: #0d1117;
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 14px;
          font-family: 'Fira Code', 'Cascadia Code', monospace;
          font-size: 13px;
          line-height: 1.8;
          padding: 24px;
          overflow-x: auto;
        }
        .kw { color: #c792ea; }
        .fn { color: #82aaff; }
        .str { color: #c3e88d; }
        .cm { color: #546e7a; }
        .num { color: #f78c6c; }

        @media (max-width: 768px) {
          .section { padding: 64px 0; }
          .hide-mobile { display: none !important; }
          .stack-mobile { flex-direction: column !important; }
        }
      `}</style>

      {/* ══════════════════════════════════
          NAVBAR
      ══════════════════════════════════ */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '18px 0',
        backdropFilter: 'blur(20px)',
        borderBottom: theme === 'dark' ? '1px solid rgba(255,255,255,.06)' : '1px solid rgba(99,102,241,.12)',
        background: theme === 'dark' ? 'rgba(13,17,23,.88)' : 'rgba(240,244,255,0.92)',
        boxShadow: theme === 'dark' ? 'none' : '0 2px 20px rgba(99,102,241,.08)',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          >
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 0 20px rgba(99,102,241,.5)' }}>⟨/⟩</div>
            <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-.5px' }}>
              <span className="glow-text">Code</span><span style={{ color: theme === 'dark' ? '#e2e8f0' : '#1e293b' }}>Mentor</span>
            </span>
          </div>

          {/* Nav links */}
          <div className="hide-mobile" style={{ display: 'flex', gap: 32, fontSize: 14, fontWeight: 500, color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
            {['Features', 'How it Works', 'Leaderboard', 'For Companies'].map(l => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g, '-')}`} style={{ color: 'inherit', textDecoration: 'none', transition: '.2s' }}
                onMouseEnter={e => e.target.style.color = '#6366f1'}
                onMouseLeave={e => e.target.style.color = theme === 'dark' ? '#94a3b8' : '#64748b'}>{l}</a>
            ))}
          </div>

          {/* CTA */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <ThemeToggle />
            <div style={{ display: 'flex', gap: 10, borderLeft: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)', paddingLeft: 16 }}>
              {user ? (
                <button
                  className="glow-btn"
                  style={{ padding: '10px 24px', fontSize: 14 }}
                  onClick={() => navigate('/dashboard')}
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <button className="ghost-btn" style={{ padding: '10px 20px', fontSize: 14 }} onClick={() => navigate('/login')}>Login</button>
                  <button className="glow-btn" style={{ padding: '10px 22px', fontSize: 14 }} onClick={() => navigate('/register')}>Get Started</button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ══════════════════════════════════
          HERO
      ══════════════════════════════════ */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', paddingTop: 80 }}>
      {/* 3D Hero Canvas */}
        <Suspense fallback={null}><HeroCanvas /></Suspense>

        {/* Grid pattern */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(99,102,241,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,.08) 1px, transparent 1px)', backgroundSize: '60px 60px', zIndex: 1 }} />

        <div className="container" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          {/* Pill badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(99,102,241,.12)', border: '1px solid rgba(99,102,241,.3)', borderRadius: 100, padding: '8px 18px', fontSize: 13, fontWeight: 600, color: '#a5b4fc', marginBottom: 32 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px #4ade80', display: 'inline-block', animation: 'pulse-glow 2s infinite' }} />
            AI-Powered Developer Growth Platform
          </div>

          {/* Headline */}
          <h1 style={{ fontSize: 'clamp(36px, 6vw, 76px)', fontWeight: 900, lineHeight: 1.08, letterSpacing: '-2px', marginBottom: 24 }}>
            One Platform.<br />
            <span className="glow-text">Every Developer.</span><br />
            Limitless Growth.
          </h1>

          {/* Subheading */}
          <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', color: theme === 'dark' ? '#94a3b8' : '#475569', maxWidth: 580, margin: '0 auto 44px', lineHeight: 1.7 }}>
            Analyze, improve, and showcase your coding skills with AI-powered insights. From your first commit to your dream job.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 64 }}>
            {user ? (
              <button className="glow-btn" style={{ fontSize: 16, padding: '16px 48px', borderRadius: 14 }} onClick={() => navigate('/dashboard')}>
                🚀 Go to Dashboard
              </button>
            ) : (
              <>
                <button className="glow-btn" style={{ fontSize: 16, padding: '16px 40px', borderRadius: 14 }} onClick={() => navigate('/register')}>
                  🚀 Get Started Free
                </button>
                <button className="ghost-btn" style={{ fontSize: 16, padding: '15px 32px', borderRadius: 14 }} onClick={() => navigate('/login')}>
                  Login
                </button>
              </>
            )}
            <button className="ghost-btn" style={{ fontSize: 16, padding: '15px 32px', borderRadius: 14, borderColor: 'rgba(251,191,36,.3)', color: '#fbbf24' }}
              onClick={() => document.getElementById('for-companies').scrollIntoView({ behavior: 'smooth' })}>
              🏢 For Companies
            </button>
          </div>

          {/* Stats row */}
          <div ref={statsRef} style={{ display: 'flex', gap: 48, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { val: devCount, suffix: '+', label: 'Developers' },
              { val: evalCount, suffix: '+', label: 'Evaluations Run' },
              { val: hireCount, suffix: '+', label: 'Hires Made' },
            ].map(({ val, suffix, label }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, color: '#4f46e5', letterSpacing: '-1px' }}>
                  {val.toLocaleString()}{suffix}
                </div>
                <div style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          WHAT IS CODEMANTRA
      ══════════════════════════════════ */}
      <section className="section" style={{ position: 'relative' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72, alignItems: 'center' }}>
          <div>
            <div className="section-tag">About the Platform</div>
            <h2 className="section-title">What is <span className="glow-text">CodeMentor</span>?</h2>
            <p className="section-sub" style={{ marginBottom: 24 }}>
              CodeMentor is an AI-powered platform designed to transform how developers learn, improve, and get hired.
            </p>
            <p style={{ color: '#6b7a99', fontSize: 16, lineHeight: 1.8, marginBottom: 32 }}>
              By combining intelligent code analysis, structured learning paths, and real-world evaluation metrics, it creates a complete ecosystem for growth — from beginners to professionals and recruiters.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="glow-btn" onClick={() => navigate('/register')}>Start Learning →</button>
            </div>
          </div>

          {/* Feature grid preview */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { icon: '🧠', t: 'AI Analysis', c: '#6366f1' },
              { icon: '📈', t: 'Progress Tracking', c: '#8b5cf6' },
              { icon: '🏆', t: 'Gamification', c: '#06b6d4' },
              { icon: '🤝', t: 'Smart Hiring', c: '#10b981' },
            ].map(({ icon, t, c }) => (
              <div key={t} className="card" style={{ padding: '28px 20px', textAlign: 'center', transition: '.3s', cursor: 'default' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{icon}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: c }}>{t}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════ */}
      <section id="how-it-works" className="section" style={{ background: 'rgba(99,102,241,.04)', borderTop: '1px solid rgba(99,102,241,.1)', borderBottom: '1px solid rgba(99,102,241,.1)', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="section-tag">Process</div>
          <h2 className="section-title" style={{ margin: '0 auto 20px' }}>How It <span className="glow-text">Works</span></h2>

          {/* 3D Data Flow Pipeline */}
          <Suspense fallback={null}><DataFlow3D /></Suspense>

          {/* Step labels below */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, gap: 0, paddingBottom: 8 }}>
            {STEPS.map((step, i) => (
              <div key={i} style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{step.icon}</div>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#8892b0', lineHeight: 1.4 }}>{step.label}</p>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '8px auto 0' }}>{i + 1}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          SOLUTIONS BY USER TYPE
      ══════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <div className="section-tag">Solutions</div>
            <h2 className="section-title">Built for <span className="glow-text">Everyone</span></h2>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 40, flexWrap: 'wrap' }}>
            {USER_TYPES.map((u, i) => (
              <button key={i} onClick={() => setActiveTab(i)}
                style={{
                  padding: '10px 22px', borderRadius: 100, fontWeight: 600, fontSize: 14, cursor: 'pointer', border: 'none', transition: '.25s',
                  background: activeTab === i ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'rgba(255,255,255,.05)',
                  color: activeTab === i ? '#fff' : '#8892b0',
                  boxShadow: activeTab === i ? '0 0 24px rgba(99,102,241,.4)' : 'none',
                }}>
                {u.emoji} {u.type}
              </button>
            ))}
          </div>

          {/* Active card */}
          <div className="card" style={{ padding: '48px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center', transition: '.3s' }}>
            <div>
              <div style={{ fontSize: 56, marginBottom: 16 }}>{USER_TYPES[activeTab].emoji}</div>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12, color: '#818cf8' }}>{USER_TYPES[activeTab].type}</div>
              <h3 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16 }}>{USER_TYPES[activeTab].tagline}</h3>
              <p style={{ color: '#8892b0', fontSize: 16, lineHeight: 1.75, marginBottom: 28 }}>{USER_TYPES[activeTab].desc}</p>
              <button className="glow-btn" onClick={() => navigate('/register')}>Get Started →</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {['AI Feedback', 'Progress Tracking', 'Benchmarks', 'Community Access'].map(f => (
                <div key={f} style={{ background: 'rgba(99,102,241,.08)', border: '1px solid rgba(99,102,241,.15)', borderRadius: 12, padding: '18px 16px', fontSize: 13, fontWeight: 600, color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: '#4ade80' }}>✓</span> {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          CORE FEATURES
      ══════════════════════════════════ */}
      <section id="features" className="section" style={{ background: 'rgba(224,231,255,0.4)', borderTop: '1px solid rgba(99,102,241,.1)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div className="section-tag">Features</div>
            <h2 className="section-title">Everything You Need to <span className="glow-text">Grow</span></h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>Hover the DNA helix to explore each feature.</p>
          </div>

          {/* Two-column: cards left, 3D DNA right */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {FEATURES.map((f, i) => (
                <div key={i} className="card" style={{ padding: '24px 20px', transition: '.3s', cursor: 'default' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(99,102,241,.15)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                  <div style={{ fontSize: 28, marginBottom: 12, filter: 'drop-shadow(0 0 8px rgba(99,102,241,.4))' }}>{f.icon}</div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, color: '#1e293b' }}>{f.title}</h3>
                  <p style={{ color: '#475569', fontSize: 13, lineHeight: 1.65 }}>{f.desc}</p>
                </div>
              ))}
            </div>
            <Suspense fallback={null}><CodeDNA /></Suspense>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          DASHBOARD PREVIEW
      ══════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <div className="section-tag">Developer Dashboard</div>
            <h2 className="section-title">Your Growth, <span className="glow-text">Visualized</span></h2>
          </div>

          {/* Mock dashboard */}
          <div style={{ background: 'rgba(255,255,255,.95)', border: '1px solid rgba(99,102,241,.15)', borderRadius: 24, padding: 24, boxShadow: '0 20px 80px rgba(99,102,241,.12)' }}>
            {/* Top bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(99,102,241,.1)' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ef4444' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#fbbf24' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#4ade80' }} />
              <span style={{ marginLeft: 12, fontSize: 13, color: '#5c6780', fontWeight: 500 }}>CodeMentor Dashboard — Aryan Mehta</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
              {/* DevScore card */}
              <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,.15), rgba(139,92,246,.1))', border: '1px solid rgba(99,102,241,.3)', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#818cf8', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>DevScore</div>
                <div style={{ fontSize: 48, fontWeight: 900, color: '#a5b4fc', lineHeight: 1 }}>92</div>
                <div style={{ fontSize: 12, color: '#4ade80', fontWeight: 600, marginTop: 6 }}>↑ +7 this week</div>
              </div>

              {/* Skill bars */}
              <div style={{ background: 'rgba(240,244,255,.8)', border: '1px solid rgba(99,102,241,.12)', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 12, color: '#818cf8', fontWeight: 600, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Skill Breakdown</div>
                {[['Code Quality', 88, '#6366f1'], ['Security', 94, '#10b981'], ['Performance', 78, '#f59e0b'], ['Readability', 91, '#8b5cf6']].map(([l, v, c]) => (
                  <div key={l} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#8892b0', marginBottom: 4 }}>
                      <span>{l}</span><span style={{ color: c, fontWeight: 700 }}>{v}</span>
                    </div>
                    <div style={{ height: 6, background: 'rgba(255,255,255,.06)', borderRadius: 3 }}>
                      <div style={{ height: '100%', width: `${v}%`, background: c, borderRadius: 3, transition: 'width 1s ease' }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Streak / Stats */}
              <div style={{ background: 'rgba(240,244,255,.8)', border: '1px solid rgba(99,102,241,.12)', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 12, color: '#6366f1', fontWeight: 600, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Statistics</div>
                {[['🔥 Current Streak', '42 days'], ['💎 Rank', '#3 Global'], ['📝 Submissions', '284'], ['🏆 Badges', '17 earned']].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid rgba(99,102,241,.08)' }}>
                    <span style={{ color: '#64748b' }}>{l}</span>
                    <span style={{ fontWeight: 700, color: '#4f46e5' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini heatmap */}
            <div style={{ background: 'rgba(240,244,255,.8)', border: '1px solid rgba(99,102,241,.1)', borderRadius: 14, padding: '16px 20px' }}>
              <div style={{ fontSize: 12, color: '#6366f1', fontWeight: 600, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Activity — Last 12 Weeks</div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {Array.from({ length: 84 }, (_, i) => {
                  const intensity = Math.random();
                  const bg = intensity > 0.75 ? '#6366f1' : intensity > 0.5 ? '#818cf8' : intensity > 0.25 ? '#c7d2fe' : '#e0e7ff';
                  return <div key={i} style={{ width: 12, height: 12, borderRadius: 3, background: bg }} />;
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          AI INSIGHTS DEMO
      ══════════════════════════════════ */}
      <section className="section" style={{ background: 'rgba(255,255,255,0.6)', borderTop: '1px solid rgba(99,102,241,.1)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
            <div>
              <div className="section-tag">AI Insights</div>
              <h2 className="section-title">Real Feedback. <span className="glow-text">Real Growth.</span></h2>
              <p className="section-sub" style={{ marginBottom: 32, color: '#475569' }}>The AI doesn't just score your code — it explains why and shows you exactly how to fix it.</p>
              {[
                { icon: '📈', t: 'Efficiency Improved', d: 'Your code efficiency improved by 32% in the last 10 submissions.' },
                { icon: '⚙️', t: 'Optimization Tip', d: 'Optimize time complexity from O(n²) → O(n log n) using a heap.' },
                { icon: '🛡️', t: 'Security Alert', d: 'Input is not sanitized — vulnerability to injection attacks detected.' },
              ].map(({ icon, t, d }) => (
                <div key={t} style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(99,102,241,.15)', border: '1px solid rgba(99,102,241,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{icon}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#1e293b', marginBottom: 4 }}>{t}</div>
                    <div style={{ color: '#475569', fontSize: 13, lineHeight: 1.6 }}>{d}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Code panel */}
            <div>
              <div className="code-block">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,.06)' }}>
                  <span style={{ fontSize: 11, background: 'rgba(99,102,241,.2)', color: '#818cf8', padding: '3px 10px', borderRadius: 100, fontFamily: 'Inter' }}>JavaScript</span>
                  <span style={{ fontSize: 11, background: 'rgba(234,179,8,.1)', color: '#fbbf24', padding: '3px 10px', borderRadius: 100, fontFamily: 'Inter' }}>⚠ 2 Issues</span>
                </div>
                <pre style={{ margin: 0 }}><code>
                  {`  `}<span className="cm">{`// ⚠ O(n²) — consider optimizing`}</span>{`
  `}<span className="kw">function</span>{` `}<span className="fn">findDuplicates</span>{`(arr) {`}{`
    `}<span className="kw">const</span>{` seen = [];`}{`
    `}<span className="kw">const</span>{` dupes = [];`}{`
    `}<span className="kw">for</span>{` (`}<span className="kw">let</span>{` i = `}<span className="num">0</span>{`; i < arr.length; i++) {`}{`
      `}<span className="kw">for</span>{` (`}<span className="kw">let</span>{` j = `}<span className="num">0</span>{`; j < seen.length; j++) {`}{`
        `}<span className="kw">if</span>{` (arr[i] === seen[j]) dupes.push(arr[i]);`}{`
      }`}{`
      seen.push(arr[i]);`}{`
    }`}{`
    `}<span className="kw">return</span>{` dupes;`}{`
  }`}
                </code></pre>
              </div>

              {/* AI suggestion box */}
              <div style={{ marginTop: 12, background: 'rgba(99,102,241,.08)', border: '1px solid rgba(99,102,241,.25)', borderRadius: 14, padding: '16px 20px' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#818cf8', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  🤖 AI Suggestion
                </div>
                <p style={{ fontSize: 13, color: '#8892b0', lineHeight: 1.6 }}>
                  Replace nested loops with a <span style={{ color: '#a5b4fc', fontFamily: 'monospace' }}>Set</span> for O(n) time complexity. This reduces runtime from ~400ms to ~8ms on large inputs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          CODING CHALLENGES PREVIEW
      ══════════════════════════════════ */}
      <ChallengesSection navigate={navigate} theme={theme} />

      {/* ══════════════════════════════════
          LEADERBOARD
      ══════════════════════════════════ */}
      <section id="leaderboard" className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div className="section-tag">Community</div>
            <h2 className="section-title">🏆 Global <span className="glow-text">Leaderboard</span></h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>Rise through the ranks. Compete with the best developers worldwide.</p>
          </div>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 32 }}>
            {['weekly', 'monthly', 'global'].map(f => (
              <button key={f} onClick={() => setLbFilter(f)}
                style={{
                  padding: '9px 22px', borderRadius: 100, fontWeight: 600, fontSize: 13, cursor: 'pointer', border: 'none', transition: '.2s', textTransform: 'capitalize',
                  background: lbFilter === f ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'rgba(255,255,255,.05)',
                  color: lbFilter === f ? '#fff' : '#8892b0',
                }}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 760, margin: '0 auto' }}>
            {(LEADERBOARD_MAP[lbFilter] || LEADERBOARD_GLOBAL).map((dev, i) => (
              <div key={dev.rank} className="card" style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 20, transition: '.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(6px)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.06)'; }}>
                <div style={{ width: 36, textAlign: 'center', fontSize: i < 3 ? 22 : 16, fontWeight: 800 }}>
                  {i < 3 ? dev.badge : <span style={{ color: '#5c6780' }}>#{dev.rank}</span>}
                </div>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: `linear-gradient(135deg, hsl(${dev.rank * 60}, 70%, 40%), hsl(${dev.rank * 60 + 40}, 70%, 55%))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 15 }}>
                  {dev.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#1e293b' }}>{dev.name}</div>
                  <div style={{ fontSize: 12, color: '#5c6780', marginTop: 2 }}>{dev.lang} · 🔥 {dev.streak} day streak</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, fontSize: 18, color: '#a5b4fc' }}>{dev.score.toLocaleString()}</div>
                  <div style={{ fontSize: 12, color: '#4ade80', fontWeight: 600 }}>{dev.trend} pts</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FOR COMPANIES
      ══════════════════════════════════ */}
      <section id="for-companies" className="section" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,.08) 0%, rgba(139,92,246,.06) 100%)', borderTop: '1px solid rgba(99,102,241,.12)', borderBottom: '1px solid rgba(99,102,241,.12)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="section-tag">For Companies</div>
          <h2 className="section-title" style={{ margin: '0 auto 16px' }}>Hire Smarter with <span className="glow-text">Data</span></h2>
          <p style={{ color: '#475569', fontSize: 17, maxWidth: 560, margin: '0 auto 56px', lineHeight: 1.7 }}>
            Stop guessing. Every candidate's DevScore, skill breakdown, and code history is one click away.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 48 }}>
            {[
              { icon: '📋', t: 'Verified Skill Profiles', d: 'Every score is earned through real evaluation, not self-reported.' },
              { icon: '⚡', t: 'Fast Screening', d: 'Filter candidates by language, score, and skill — in seconds.' },
              { icon: '📊', t: 'Benchmark Reports', d: 'See how candidates compare to industry averages.' },
              { icon: '🤝', t: 'Team Fit Analysis', d: 'Match candidates to your team\'s tech stack and culture.' },
            ].map(({ icon, t, d }) => (
              <div key={t} className="card" style={{ padding: '28px 22px', textAlign: 'left', transition: '.3s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ fontSize: 28, marginBottom: 14 }}>{icon}</div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, color: '#1e293b' }}>{t}</div>
                <div style={{ color: '#475569', fontSize: 13, lineHeight: 1.65 }}>{d}</div>
              </div>
            ))}
          </div>

          <button className="glow-btn" style={{ fontSize: 16, padding: '16px 44px' }}>
            🏢 Get Company Access →
          </button>
        </div>
      </section>

      {/* ══════════════════════════════════
          LOGIN / SIGNUP CTA
      ══════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,.12) 0%, rgba(139,92,246,.08) 100%)', border: '1px solid rgba(99,102,241,.2)', borderRadius: 28, padding: '64px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div className="orb" style={{ width: 300, height: 300, background: '#6366f1', top: -100, right: -100, opacity: .15 }} />
            <div className="orb" style={{ width: 200, height: 200, background: '#8b5cf6', bottom: -50, left: -50, opacity: .1 }} />

            <div style={{ position: 'relative', zIndex: 2 }}>
              <h2 style={{ fontSize: 'clamp(26px, 4vw, 48px)', fontWeight: 900, marginBottom: 16 }}>
                Ready to <span className="glow-text">Level Up</span>?
              </h2>
              <p style={{ color: '#475569', fontSize: 17, maxWidth: 480, margin: '0 auto 40px', lineHeight: 1.7 }}>
                Join 84,000+ developers who are growing smarter, not harder. Free to start. No credit card required.
              </p>

              <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="glow-btn" style={{ fontSize: 16, padding: '16px 40px' }} onClick={() => navigate('/register')}>
                  Create Free Account
                </button>
                <button className="ghost-btn" style={{ fontSize: 16, padding: '15px 32px' }} onClick={() => navigate('/login')}>
                  Already have an account → Login
                </button>
              </div>

              <p style={{ marginTop: 24, fontSize: 13, color: '#3d4f6a' }}>
                🔒 Secure · 🌐 Global community · ⚡ AI-powered
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FOOTER
      ══════════════════════════════════ */}
      <footer style={{ 
        borderTop: `1px solid ${theme === 'dark' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(99, 102, 241, 0.08)'}`, 
        padding: '64px 0 32px', 
        background: theme === 'dark' ? '#090d16' : '#f8fafc',
        transition: 'background-color 0.3s ease, border-color 0.3s ease'
      }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40, marginBottom: 48 }}>
            {/* Brand */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>⟨/⟩</div>
                <span style={{ fontWeight: 800, fontSize: 17, color: theme === 'dark' ? '#ffffff' : '#0f172a' }}><span className="glow-text">Code</span>Mantra</span>
              </div>
              <p style={{ color: theme === 'dark' ? '#94a3b8' : '#475569', fontSize: 14, lineHeight: 1.7, maxWidth: 260 }}>
                Where developers evolve and talent is discovered. Code smarter. Grow faster. Get hired.
              </p>
              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                {['𝕏', 'in', '🐙', '▶'].map(s => (
                  <div key={s} style={{ 
                    width: 36, 
                    height: 36, 
                    borderRadius: 8, 
                    background: theme === 'dark' ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.03)', 
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,.08)' : '1px solid rgba(0,0,0,.08)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: 14, 
                    cursor: 'pointer', 
                    transition: '.2s',
                    color: theme === 'dark' ? '#94a3b8' : '#475569'
                  }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(99,102,241,.15)';
                      e.currentTarget.style.color = '#6366f1';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = theme === 'dark' ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.03)';
                      e.currentTarget.style.color = theme === 'dark' ? '#94a3b8' : '#475569';
                    }}>{s}</div>
                ))}
              </div>
            </div>
 
            {/* Links */}
            {[
              { title: 'Platform', links: ['Features', 'How it Works', 'Pricing', 'Changelog'] },
              { title: 'Community', links: ['Leaderboard', 'Challenges', 'Blog', 'Discord'] },
              { title: 'Company', links: ['About', 'Careers', 'Contact', 'Privacy Policy'] },
            ].map(({ title, links }) => (
              <div key={title}>
                <div style={{ 
                  fontWeight: 700, 
                  fontSize: 13, 
                  color: theme === 'dark' ? '#f8fafc' : '#0f172a', 
                  marginBottom: 16, 
                  textTransform: 'uppercase', 
                  letterSpacing: 1.5 
                }}>{title}</div>
                {links.map(l => (
                  <div key={l} style={{ 
                    color: theme === 'dark' ? '#94a3b8' : '#475569', 
                    fontSize: 14, 
                    marginBottom: 10, 
                    cursor: 'pointer', 
                    transition: 'color .2s ease' 
                  }}
                    onMouseEnter={e => e.target.style.color = theme === 'dark' ? '#818cf8' : '#4f46e5'}
                    onMouseLeave={e => e.target.style.color = theme === 'dark' ? '#94a3b8' : '#475569'}>{l}</div>
                ))}
              </div>
            ))}
          </div>
 
          <div style={{ 
            borderTop: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'}`, 
            paddingTop: 24, 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexWrap: 'wrap', 
            gap: 12 
          }}>
            <div style={{ color: theme === 'dark' ? '#64748b' : '#64748b', fontSize: 13 }}>
              © 2026 CodeMentor. All rights reserved.
            </div>
            <div style={{ display: 'flex', gap: 20, fontSize: 13, color: theme === 'dark' ? '#64748b' : '#64748b' }}>
              {['Terms', 'Privacy', 'Security', 'Status'].map(l => (
                <span key={l} style={{ cursor: 'pointer', transition: '.2s' }}
                  onMouseEnter={e => e.target.style.color = theme === 'dark' ? '#818cf8' : '#4f46e5'}
                  onMouseLeave={e => e.target.style.color = theme === 'dark' ? '#64748b' : '#64748b'}>{l}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
