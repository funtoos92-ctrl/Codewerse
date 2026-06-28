import React, { useState } from 'react';
import { Users, Trophy, Plus, ChevronRight, Zap, Crown, Shield, Code2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CONTESTS = [
  { id: 1, title: 'Weekend Blitz #14', status: 'open', ends: '2d 4h', problems: 4, teams: 23, maxTeamSize: 3, prize: 'Premium Badge' },
  { id: 2, title: 'System Design Showdown', status: 'open', ends: '5d 12h', problems: 2, teams: 14, maxTeamSize: 4, prize: 'Design Master Badge' },
  { id: 3, title: 'Algorithm Sprint', status: 'upcoming', ends: 'Starts in 2d', problems: 6, teams: 0, maxTeamSize: 2, prize: 'Sprint Champion Badge' },
  { id: 4, title: 'May Hackathon', status: 'upcoming', ends: 'Starts in 7d', problems: 8, teams: 0, maxTeamSize: 4, prize: '1000 XP + Certificate' },
];

const ROLES = [
  { id: 'navigator', label: 'Navigator', icon: '🧭', desc: 'Designs the approach, reviews code, thinks about edge cases.' },
  { id: 'driver', label: 'Driver', icon: '⌨️', desc: 'Writes the code, implements the solution.' },
  { id: 'researcher', label: 'Researcher', icon: '🔬', desc: 'Looks up algorithms, analyses complexity, finds references.' },
  { id: 'tester', label: 'Tester', icon: '🧪', desc: 'Writes test cases, finds edge cases, validates correctness.' },
];

const LEADERBOARD = [
  { rank: 1, team: 'Alpha Squad', score: 2840, solved: 4, members: ['alex_c', 'priya_d', 'neo_x'] },
  { rank: 2, team: 'Binary Beasts', score: 2720, solved: 4, members: ['ria_j', 'tanmay_s'] },
  { rank: 3, team: 'Code Ninjas', score: 2500, solved: 3, members: ['sam_b', 'dev_r', 'kai_m', 'ana_p'] },
  { rank: 4, team: 'Stack Overflow', score: 2200, solved: 3, members: ['joe_k', 'lin_x'] },
  { rank: 5, team: 'The Debuggers', score: 1980, solved: 2, members: ['raj_m', 'sarah_c', 'tom_n'] },
];

const STATUS_COLORS = { open: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400', upcoming: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400', ended: 'bg-gray-100 dark:bg-slate-700 text-gray-500' };

const TeamContestsTab = () => {
  const [view, setView] = useState('contests');
  const [creating, setCreating] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [selectedContest, setSelectedContest] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [myTeam, setMyTeam] = useState(null);
  const [members, setMembers] = useState(['']);

  const createTeam = () => {
    if (!teamName.trim()) return;
    setMyTeam({ name: teamName, contest: selectedContest, role: selectedRole, members: members.filter(Boolean) });
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Users className="w-6 h-6 text-cyan-500"/>Team Contests</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Compete in teams of 2–4. Assign roles, divide problems, win together.</p>
        </div>
        <div className="flex gap-2">
          {[['contests', '🏆 Contests'], ['leaderboard', '📊 Rankings']].map(([v, l]) => (
            <button key={v} onClick={() => setView(v)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${view === v ? 'bg-cyan-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{l}</button>
          ))}
        </div>
      </div>

      {myTeam && (
        <div className="bg-gradient-to-r from-cyan-600 to-blue-700 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5"/>
            <h3 className="font-black">Your Team: {myTeam.name}</h3>
            <span className="ml-auto text-xs bg-white/20 px-2 py-1 rounded-full">{myTeam.contest?.title}</span>
          </div>
          <div className="flex gap-3 text-sm">
            <div><span className="opacity-70">Your Role: </span><span className="font-bold">{myTeam.role?.label}</span></div>
            <div><span className="opacity-70">Members: </span><span className="font-bold">{myTeam.members.length + 1}</span></div>
          </div>
        </div>
      )}

      {view === 'contests' && (
        <div className="space-y-4">
          {CONTESTS.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
              <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center text-white font-black">{i + 1}</div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{c.title}</h3>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${STATUS_COLORS[c.status]}`}>{c.status}</span>
                      <span className="text-xs text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3"/>{c.ends}</span>
                      <span className="text-xs text-gray-400">{c.teams} teams · max {c.maxTeamSize}/team</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs text-gray-400">Prize</div>
                    <div className="text-xs font-bold text-amber-600">{c.prize}</div>
                  </div>
                  {c.status === 'open' && (
                    <button onClick={() => { setSelectedContest(c); setCreating(true); }}
                      className="px-4 py-2 bg-cyan-600 text-white rounded-xl text-sm font-bold hover:bg-cyan-700 transition-colors flex items-center gap-1.5">
                      <Plus className="w-4 h-4"/>Create Team
                    </button>
                  )}
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {Array.from({ length: c.problems }, (_, i) => (
                  <div key={i} className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 px-3 py-1 rounded-full flex items-center gap-1"><Code2 className="w-3 h-3"/>Problem {i + 1}</div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {view === 'leaderboard' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-700">
            <h3 className="font-bold text-gray-900 dark:text-white">Weekend Blitz #14 — Team Rankings</h3>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-slate-700">
            {LEADERBOARD.map(entry => (
              <div key={entry.rank} className={`flex items-center gap-4 px-5 py-4 ${entry.rank === 1 ? 'bg-amber-50 dark:bg-amber-900/10' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0 ${entry.rank === 1 ? 'bg-amber-500 text-white' : entry.rank === 2 ? 'bg-gray-400 text-white' : entry.rank === 3 ? 'bg-orange-800 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>
                  {entry.rank === 1 ? <Crown className="w-4 h-4"/> : entry.rank}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-gray-900 dark:text-white">{entry.team}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{entry.members.join(', ')}</div>
                </div>
                <div className="text-right">
                  <div className="font-black text-gray-900 dark:text-white">{entry.score}</div>
                  <div className="text-xs text-gray-400">{entry.solved} solved</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Team Modal */}
      <AnimatePresence>
        {creating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setCreating(false)}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-xl font-black text-gray-900 dark:text-white mb-5">Create Team for {selectedContest?.title}</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Team Name</label>
                  <input value={teamName} onChange={e => setTeamName(e.target.value)} placeholder="e.g. Alpha Squad"
                    className="w-full mt-1 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-gray-800 dark:text-slate-200" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Your Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    {ROLES.map(r => (
                      <button key={r.id} onClick={() => setSelectedRole(r)}
                        className={`p-3 rounded-xl border-2 text-left transition-all ${selectedRole?.id === r.id ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20' : 'border-gray-200 dark:border-slate-600 hover:border-cyan-300'}`}>
                        <div className="text-lg mb-1">{r.icon}</div>
                        <div className="text-xs font-bold text-gray-800 dark:text-slate-200">{r.label}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Invite Members (usernames)</label>
                  {members.map((m, i) => (
                    <input key={i} value={m} onChange={e => setMembers(ms => ms.map((x, j) => j === i ? e.target.value : x))} placeholder={`Member ${i + 1} username`}
                      className="w-full mt-1.5 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-gray-800 dark:text-slate-200" />
                  ))}
                  {members.length < (selectedContest?.maxTeamSize || 4) - 1 && (
                    <button onClick={() => setMembers(m => [...m, ''])} className="mt-2 text-xs text-cyan-600 dark:text-cyan-400 font-bold hover:underline">+ Add member</button>
                  )}
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={createTeam} disabled={!teamName.trim() || !selectedRole}
                    className="flex-1 py-2.5 bg-cyan-600 text-white rounded-xl font-bold hover:bg-cyan-700 disabled:opacity-40 transition-colors">Create Team</button>
                  <button onClick={() => setCreating(false)} className="px-4 py-2.5 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl font-bold hover:bg-gray-200 transition-colors">Cancel</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default TeamContestsTab;
