import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Swords, Clock, Trophy, Users, Zap, Lock, ChevronRight, Play,
  Star, Target, Flame, Medal, Crown, Timer, CheckCircle2, XCircle,
  BarChart2, AlertCircle, Loader2, CalendarDays, Sparkles, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Mock contest data ────────────────────────────────────────────────────────
const MOCK_CONTESTS = [
  {
    id: 'c1',
    title: 'Weekend Sprint: Arrays & Hashing',
    type: 'sprint',
    status: 'live',
    difficulty: 'medium',
    startTime: new Date(Date.now() - 3600 * 1000),
    endTime: new Date(Date.now() + 5400 * 1000),
    prize: '500 XP + Gold Badge',
    participants: 247,
    problems: 3,
    sponsor: null,
    tags: ['Arrays', 'Hash Maps', 'Strings'],
    description: 'Solve 3 progressively harder array problems. Fastest clean solutions win!',
    leaderboard: [
      { rank: 1, name: 'AlgoMaster99', score: 300, time: '18m 42s', badge: '👑' },
      { rank: 2, name: 'CodeNinja_X', score: 300, time: '21m 05s', badge: '🥈' },
      { rank: 3, name: 'DevKing42', score: 250, time: '25m 00s', badge: '🥉' },
      { rank: 4, name: 'ByteWizard', score: 200, time: '28m 11s', badge: '' },
      { rank: 5, name: 'You', score: 0, time: '—', badge: '', isYou: true },
    ],
  },
  {
    id: 'c2',
    title: 'Algorithm Blitz: Tree Structures',
    type: 'blitz',
    status: 'upcoming',
    difficulty: 'hard',
    startTime: new Date(Date.now() + 86400 * 1000),
    endTime: new Date(Date.now() + 86400 * 1000 + 7200 * 1000),
    prize: '1000 XP + Platinum Badge',
    participants: 89,
    problems: 4,
    sponsor: null,
    tags: ['Trees', 'Graphs', 'BFS', 'DFS'],
    description: '4 hard tree traversal problems. Only for the brave. Top 10 get platinum badges.',
    leaderboard: [],
  },
  {
    id: 'c3',
    title: 'Monthly Hackathon: Build a Mini Interpreter',
    type: 'hackathon',
    status: 'upcoming',
    difficulty: 'expert',
    startTime: new Date(Date.now() + 5 * 86400 * 1000),
    endTime: new Date(Date.now() + 7 * 86400 * 1000),
    prize: '3000 XP + Certificate + Feature Spotlight',
    participants: 342,
    problems: 1,
    sponsor: 'CodeMentor AI',
    tags: ['System Design', 'Parsing', 'Interpreters', 'Compilers'],
    description: 'Build a working mini programming language interpreter from scratch. Submit your GitHub repo.',
    leaderboard: [],
  },
  {
    id: 'c4',
    title: 'Dynamic Programming Deep Dive',
    type: 'sprint',
    status: 'ended',
    difficulty: 'hard',
    startTime: new Date(Date.now() - 3 * 86400 * 1000),
    endTime: new Date(Date.now() - 2 * 86400 * 1000),
    prize: '800 XP + Silver Badge',
    participants: 512,
    problems: 5,
    sponsor: null,
    tags: ['DP', 'Memoization', 'Tabulation'],
    description: 'A brutal DP contest. 5 problems in 2 hours.',
    leaderboard: [
      { rank: 1, name: 'DPGod', score: 500, time: '45m 12s', badge: '👑' },
      { rank: 2, name: 'Recursion_King', score: 450, time: '58m 00s', badge: '🥈' },
      { rank: 3, name: 'You', score: 350, time: '1h 22m', badge: '🥉', isYou: true },
    ],
    userResult: { rank: 3, score: 350, solved: 4 },
  },
];

// ─── Countdown Timer ──────────────────────────────────────────────────────────
const Countdown = ({ targetTime, label }) => {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, Math.floor((targetTime - Date.now()) / 1000));
      setRemaining(diff);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetTime]);

  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;
  const pad = n => String(n).padStart(2, '0');

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      <div className="flex items-center gap-1">
        {[pad(h), pad(m), pad(s)].map((unit, i) => (
          <React.Fragment key={i}>
            <div className="bg-slate-900 dark:bg-slate-950 text-white font-black text-lg px-2 py-1 rounded-lg min-w-[36px] text-center tabular-nums">
              {unit}
            </div>
            {i < 2 && <span className="text-slate-400 font-black text-lg">:</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

// ─── Contest Card ─────────────────────────────────────────────────────────────
const statusStyles = {
  live:     { dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', label: 'LIVE NOW', pulse: true },
  upcoming: { dot: 'bg-amber-500',   badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',    label: 'UPCOMING', pulse: false },
  ended:    { dot: 'bg-slate-400',   badge: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400',        label: 'ENDED',    pulse: false },
};

const difficultyBadge = {
  easy:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  hard:   'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
  expert: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
};

const typeIcon = { sprint: Zap, blitz: Flame, hackathon: Sparkles };
const typeColor = { sprint: 'text-indigo-500', blitz: 'text-rose-500', hackathon: 'text-purple-500' };

const ContestCard = ({ contest, onClick }) => {
  const ss = statusStyles[contest.status];
  const TypeIcon = typeIcon[contest.type] || Swords;
  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={() => onClick(contest)}
      className={`bg-white dark:bg-slate-800 rounded-2xl border ${contest.status === 'live' ? 'border-emerald-200 dark:border-emerald-800 shadow-lg shadow-emerald-50 dark:shadow-emerald-900/10' : 'border-slate-200 dark:border-slate-700'} p-5 cursor-pointer hover:shadow-md transition-all`}
    >
      {/* Top Row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${contest.status === 'live' ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-slate-100 dark:bg-slate-700'}`}>
            <TypeIcon size={16} className={typeColor[contest.type]} />
          </div>
          <h3 className="font-black text-slate-800 dark:text-white text-sm truncate">{contest.title}</h3>
        </div>
        <div className={`flex items-center gap-1.5 ml-3 px-2 py-0.5 rounded-full text-[10px] font-black flex-shrink-0 ${ss.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${ss.dot} ${ss.pulse ? 'animate-pulse' : ''}`} />
          {ss.label}
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">{contest.description}</p>

      {/* Timer */}
      {contest.status === 'live' && (
        <div className="mb-4 flex justify-center">
          <Countdown targetTime={contest.endTime} label="Time Remaining" />
        </div>
      )}
      {contest.status === 'upcoming' && (
        <div className="mb-4 flex justify-center">
          <Countdown targetTime={contest.startTime} label="Starts In" />
        </div>
      )}
      {contest.status === 'ended' && contest.userResult && (
        <div className="mb-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400">Your Result</span>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-black text-indigo-600 dark:text-indigo-400">Rank #{contest.userResult.rank}</span>
            <span className="text-slate-500">•</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">{contest.userResult.score} pts</span>
            <span className="text-slate-500">•</span>
            <span className="font-bold text-slate-600 dark:text-slate-400">{contest.userResult.solved} solved</span>
          </div>
        </div>
      )}

      {/* Meta Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1"><Users size={11} /> {contest.participants.toLocaleString()}</span>
          <span className="flex items-center gap-1"><Target size={11} /> {contest.problems} problems</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${difficultyBadge[contest.difficulty]}`}>{contest.difficulty}</span>
        </div>
        <ChevronRight size={16} className="text-slate-300 dark:text-slate-600" />
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {contest.tags.slice(0, 3).map(t => (
          <span key={t} className="text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full font-medium">{t}</span>
        ))}
      </div>
    </motion.div>
  );
};

// ─── Contest Detail Panel ─────────────────────────────────────────────────────
const ContestDetail = ({ contest, onClose }) => {
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const navigate = useNavigate();
  const ss = statusStyles[contest.status];
  const TypeIcon = typeIcon[contest.type] || Swords;

  const handleJoin = async () => {
    setJoining(true);
    await new Promise(r => setTimeout(r, 1000)); // simulate API
    setJoined(true);
    setJoining(false);
  };

  const handleStart = () => navigate('/editor');

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xl"
    >
      {/* Header */}
      <div className={`p-6 ${contest.status === 'live' ? 'bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20' : contest.status === 'upcoming' ? 'bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20' : 'bg-slate-50 dark:bg-slate-900/50'} border-b border-slate-100 dark:border-slate-700`}>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 shadow flex items-center justify-center">
              <TypeIcon size={20} className={typeColor[contest.type]} />
            </div>
            <div>
              <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black mb-1 ${ss.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${ss.dot} ${ss.pulse ? 'animate-pulse' : ''}`} />
                {ss.label}
              </div>
              <h2 className="text-lg font-black text-slate-800 dark:text-white">{contest.title}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors">
            <XCircle size={20} />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{contest.description}</p>

        {/* Timer */}
        <div className="mt-4 flex justify-center">
          {contest.status === 'live' && <Countdown targetTime={contest.endTime} label="Time Remaining" />}
          {contest.status === 'upcoming' && <Countdown targetTime={contest.startTime} label="Starts In" />}
          {contest.status === 'ended' && (
            <div className="text-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contest ended</span>
              <div className="text-sm text-slate-600 dark:text-slate-300 mt-1">{new Date(contest.endTime).toLocaleString()}</div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Participants', value: contest.participants.toLocaleString(), icon: Users },
            { label: 'Problems', value: contest.problems, icon: Target },
            { label: 'Difficulty', value: contest.difficulty, icon: BarChart2 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 text-center">
              <Icon size={16} className="text-indigo-500 mx-auto mb-1" />
              <div className="text-lg font-black text-slate-800 dark:text-white capitalize">{value}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{label}</div>
            </div>
          ))}
        </div>

        {/* Prize */}
        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 flex items-center gap-3">
          <Trophy size={24} className="text-yellow-500 flex-shrink-0" />
          <div>
            <div className="text-xs font-bold text-yellow-600 dark:text-yellow-400 uppercase tracking-wider mb-0.5">Prize Pool</div>
            <div className="font-black text-yellow-800 dark:text-yellow-300">{contest.prize}</div>
          </div>
        </div>

        {/* Tags */}
        <div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Topics Covered</div>
          <div className="flex flex-wrap gap-2">
            {contest.tags.map(t => (
              <span key={t} className="px-3 py-1. text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full font-bold">{t}</span>
            ))}
          </div>
        </div>

        {/* Schedule */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Schedule</div>
          <div className="flex items-center gap-3 text-sm">
            <CalendarDays size={15} className="text-indigo-500 flex-shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">
              <strong>Start:</strong> {new Date(contest.startTime).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Clock size={15} className="text-rose-500 flex-shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">
              <strong>End:</strong> {new Date(contest.endTime).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Leaderboard Preview */}
        {contest.leaderboard?.length > 0 && (
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Live Leaderboard</div>
            <div className="space-y-2">
              {contest.leaderboard.map(entry => (
                <div
                  key={entry.rank}
                  className={`flex items-center gap-3 p-3 rounded-xl ${entry.isYou ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-900/50'}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs ${entry.rank === 1 ? 'bg-yellow-400 text-yellow-900' : entry.rank === 2 ? 'bg-slate-300 text-slate-700' : entry.rank === 3 ? 'bg-amber-500 text-amber-900' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
                    {entry.badge || entry.rank}
                  </div>
                  <span className={`flex-1 text-sm font-bold ${entry.isYou ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>
                    {entry.name} {entry.isYou && <span className="text-[10px] font-black ml-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-full">YOU</span>}
                  </span>
                  <span className="text-xs font-black text-slate-800 dark:text-white">{entry.score} pts</span>
                  <span className="text-[10px] text-slate-400 font-medium w-16 text-right">{entry.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        {contest.status === 'live' && (
          <button
            onClick={joined ? handleStart : handleJoin}
            disabled={joining}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-base shadow-xl shadow-emerald-500/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {joining ? <Loader2 size={18} className="animate-spin" /> : joined ? <><Play className="fill-current" size={18} /> Start Solving</> : <><Zap size={18} /> Join Contest</>}
          </button>
        )}
        {contest.status === 'upcoming' && (
          <button
            onClick={joined ? undefined : handleJoin}
            disabled={joining || joined}
            className={`w-full py-4 rounded-2xl font-black text-base shadow-lg transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed ${joined ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-300 dark:border-emerald-700' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-indigo-500/20 hover:-translate-y-0.5'}`}
          >
            {joining ? <Loader2 size={18} className="animate-spin" /> : joined ? <><CheckCircle2 size={18} /> Registered! Reminder set</> : <><Bell size={18} /> Register & Set Reminder</>}
          </button>
        )}
        {contest.status === 'ended' && (
          <button
            onClick={handleStart}
            className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-black text-base hover:bg-slate-200 dark:hover:bg-slate-600 transition-all flex items-center justify-center gap-2"
          >
            Practice These Problems →
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ─── Main ContestsTab ─────────────────────────────────────────────────────────
const ContestsTab = () => {
  const [filter, setFilter] = useState('all'); // all | live | upcoming | ended
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const filtered = MOCK_CONTESTS.filter(c => filter === 'all' || c.status === filter);

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-500 to-orange-500 flex items-center justify-center shadow-lg">
              <Swords className="text-white" size={18} />
            </div>
            Contests & Hackathons
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 ml-12">Compete with developers worldwide and climb the ranks</p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {['all', 'live', 'upcoming', 'ended'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${filter === f ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Live Now', value: MOCK_CONTESTS.filter(c => c.status === 'live').length, icon: Flame, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Upcoming', value: MOCK_CONTESTS.filter(c => c.status === 'upcoming').length, icon: CalendarDays, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
          { label: 'Total Participants (This Month)', value: '1.2k+', icon: Users, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
          { label: 'Your Best Rank', value: '#3', icon: Crown, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4 flex items-center gap-3`}>
            <Icon size={20} className={color} />
            <div>
              <div className="text-xl font-black text-slate-800 dark:text-white">{value}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Contest Grid + Detail */}
      <div className={`grid gap-6 ${selected ? 'grid-cols-1 lg:grid-cols-[1fr_420px]' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'}`}>
        <div className={`grid gap-4 ${selected ? 'grid-cols-1' : 'contents'}`}>
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-16 text-slate-400">
              <Swords size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-bold">No contests in this category</p>
            </div>
          ) : (
            filtered.map(c => (
              <ContestCard
                key={c.id}
                contest={c}
                onClick={(c) => setSelected(selected?.id === c.id ? null : c)}
              />
            ))
          )}
        </div>

        <AnimatePresence>
          {selected && (
            <div className="lg:sticky lg:top-4 self-start">
              <ContestDetail
                contest={selected}
                onClose={() => setSelected(null)}
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-6 text-white flex items-center justify-between gap-6 flex-wrap shadow-xl shadow-indigo-500/20">
        <div>
          <h3 className="font-black text-xl mb-1.5">🚀 Want to host your own contest?</h3>
          <p className="text-indigo-200 text-sm">Become a CodeMentor verified organizer and set challenges for your community.</p>
        </div>
        <button className="bg-white text-indigo-700 font-black px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg flex-shrink-0">
          Apply to Host
        </button>
      </div>
    </div>
  );
};

export default ContestsTab;
