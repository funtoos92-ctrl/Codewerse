import React, { useState } from 'react';
import { Zap, Shield, Flame, Star, Gift, Clock, Lock, CheckCircle, Trophy, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const POWER_UPS = [
  { id: 'freeze', icon: '🧊', name: 'Streak Freeze', desc: 'Protect your streak for 1 missed day. Auto-activates when you skip a day.', cost: 50, owned: 2, color: 'from-blue-400 to-cyan-500', active: false, rarity: 'Common' },
  { id: 'double', icon: '⚡', name: 'Double XP', desc: 'Earn 2× XP from your next 3 problem submissions.', cost: 80, owned: 1, color: 'from-yellow-400 to-orange-500', active: false, rarity: 'Rare', duration: '3 problems' },
  { id: 'hint', icon: '💡', name: 'Hint Pass', desc: 'Get one AI hint without any score penalty.', cost: 40, owned: 4, color: 'from-amber-400 to-yellow-500', active: false, rarity: 'Common' },
  { id: 'time', icon: '⏰', name: 'Time Warp', desc: 'Gain 5 extra minutes on your next timed challenge.', cost: 60, owned: 2, color: 'from-violet-400 to-purple-500', active: false, rarity: 'Uncommon' },
  { id: 'review', icon: '🔍', name: 'Review Boost', desc: 'Skip 2 flashcards this session without affecting your SM-2 schedule.', cost: 30, owned: 3, color: 'from-emerald-400 to-teal-500', active: false, rarity: 'Common' },
  { id: 'shield', icon: '🛡️', name: 'Rank Shield', desc: 'Protect your leaderboard rank for 24 hours from being overtaken.', cost: 120, owned: 0, color: 'from-red-400 to-rose-500', active: false, rarity: 'Epic' },
];

const HOW_TO_EARN = [
  { icon: '🔥', text: 'Complete 7-day streak', reward: 50 },
  { icon: '⭐', text: 'Score 90%+ on any problem', reward: 40 },
  { icon: '🏆', text: 'Finish a contest', reward: 80 },
  { icon: '📚', text: 'Complete 10 flashcard reviews', reward: 30 },
  { icon: '🎯', text: 'Daily quest completion', reward: 20 },
  { icon: '👥', text: 'Mentor session completed', reward: 60 },
];

const RARITY_COLORS = { Common: 'text-gray-500', Uncommon: 'text-emerald-600', Rare: 'text-blue-600', Epic: 'text-purple-600' };

const StreakPowerUps = () => {
  const [powerUps, setPowerUps] = useState(POWER_UPS);
  const [coins, setCoins] = useState(220);
  const [activated, setActivated] = useState(null);
  const [tab, setTab] = useState('inventory');

  const activate = (pu) => {
    if (pu.owned === 0) return;
    setPowerUps(pus => pus.map(p => p.id === pu.id ? { ...p, active: true, owned: p.owned - 1 } : p));
    setActivated(pu.name);
    setTimeout(() => setActivated(null), 3000);
  };

  const buy = (pu) => {
    if (coins < pu.cost) return;
    setCoins(c => c - pu.cost);
    setPowerUps(pus => pus.map(p => p.id === pu.id ? { ...p, owned: p.owned + 1 } : p));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Zap className="w-6 h-6 text-yellow-500"/>Streak Power-Ups</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Earn coins by solving problems and completing quests. Spend them on power-ups.</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-2 rounded-xl">
          <span className="text-lg">🪙</span>
          <span className="font-black text-amber-700 dark:text-amber-400 text-lg">{coins}</span>
          <span className="text-xs text-amber-600 dark:text-amber-500 font-semibold">coins</span>
        </div>
      </div>

      {/* Activation Toast */}
      <AnimatePresence>
        {activated && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2 font-bold">
            <CheckCircle className="w-5 h-5"/>Power-Up Activated: {activated}!
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2">
        {[['inventory', '🎒 Inventory'], ['shop', '🛒 Shop'], ['earn', '💰 Earn Coins']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${tab === v ? 'bg-yellow-500 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{l}</button>
        ))}
      </div>

      {tab === 'inventory' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {powerUps.map((pu, i) => (
            <motion.div key={pu.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
              className={`bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden ${pu.active ? 'border-emerald-300 dark:border-emerald-700' : 'border-gray-100 dark:border-slate-700'}`}>
              <div className={`h-1.5 bg-gradient-to-r ${pu.color}`}/>
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-3xl">{pu.icon}</div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold ${RARITY_COLORS[pu.rarity]}`}>{pu.rarity}</span>
                    <div className={`text-lg font-black mt-0.5 ${pu.owned > 0 ? 'text-gray-900 dark:text-white' : 'text-gray-300 dark:text-slate-600'}`}>×{pu.owned}</div>
                  </div>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">{pu.name}</h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 leading-relaxed">{pu.desc}</p>
                {pu.duration && <div className="text-xs text-gray-400 mt-1 flex items-center gap-1"><Clock className="w-3 h-3"/>{pu.duration}</div>}
                <button onClick={() => activate(pu)} disabled={pu.owned === 0 || pu.active}
                  className={`mt-4 w-full py-2 rounded-xl text-sm font-bold transition-all ${pu.active ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : pu.owned > 0 ? `bg-gradient-to-r ${pu.color} text-white hover:opacity-90` : 'bg-gray-100 dark:bg-slate-700 text-gray-400 cursor-not-allowed'}`}>
                  {pu.active ? '✓ Active' : pu.owned === 0 ? '🔒 None Owned' : '⚡ Activate'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === 'shop' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {powerUps.map((pu, i) => (
            <motion.div key={pu.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
              <div className={`h-1.5 bg-gradient-to-r ${pu.color}`}/>
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-3xl">{pu.icon}</div>
                  <span className={`text-[10px] font-bold ${RARITY_COLORS[pu.rarity]}`}>{pu.rarity}</span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">{pu.name}</h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{pu.desc}</p>
                <button onClick={() => buy(pu)} disabled={coins < pu.cost}
                  className={`mt-4 w-full py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${coins >= pu.cost ? `bg-gradient-to-r ${pu.color} text-white hover:opacity-90` : 'bg-gray-100 dark:bg-slate-700 text-gray-400 cursor-not-allowed'}`}>
                  <span>🪙</span>{pu.cost} coins {coins < pu.cost && '(insufficient)'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === 'earn' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">How to Earn Coins</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {HOW_TO_EARN.map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30">
                  <div className="text-2xl">{item.icon}</div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-700 dark:text-slate-200">{item.text}</p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-700 dark:text-amber-400 font-black">🪙{item.reward}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-6 text-white">
            <h3 className="font-black text-lg mb-2">🎁 Daily Login Bonus</h3>
            <p className="text-amber-100 mb-4">Log in every day to claim your bonus coins. Streak multiplier increases your daily reward!</p>
            <div className="flex gap-3">
              {[10, 15, 20, 30, 40, 50, 75].map((bonus, i) => (
                <div key={i} className={`text-center flex-1 py-2 rounded-xl ${i < 4 ? 'bg-white/30' : 'bg-white/10'}`}>
                  <div className="text-xs font-bold">{i < 4 ? '✓' : `Day ${i+1}`}</div>
                  <div className="text-xs font-black">🪙{bonus}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default StreakPowerUps;
