import React, { useState, useEffect } from 'react';
import { 
  Zap, Trophy, Flame, Clock, CheckCircle2, 
  ChevronRight, Lock, Star, Coins, ArrowRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const DailyQuests = () => {
  const [streak, setStreak] = useState(5);
  const [points, setPoints] = useState(450);
  const [timer, setTimer] = useState('14:22:05');

  const [quests, setQuests] = useState([
    {
      id: 1,
      title: 'Bug Hunter',
      desc: 'Find and fix a logical error in a Javascript snippet',
      reward: 50,
      rewardType: 'XP',
      progress: 0,
      target: 1,
      status: 'available',
      tag: 'Coding',
      icon: '🐛'
    },
    {
      id: 2,
      title: 'Speed Demon',
      desc: 'Complete an evaluation with over 80 DevScore in under 5 minutes',
      reward: 100,
      rewardType: 'XP',
      progress: 0.7,
      target: 1,
      status: 'in-progress',
      tag: 'Performance',
      icon: '⚡'
    },
    {
      id: 3,
      title: 'The Critic',
      desc: 'Submit 3 high-quality peer reviews today',
      reward: 150,
      rewardType: 'Karma',
      progress: 2,
      target: 3,
      status: 'in-progress',
      tag: 'Community',
      icon: '✍️'
    },
    {
      id: 4,
      title: 'Interview Ready',
      desc: 'Complete a Mock Interview on Medium difficulty',
      reward: 200,
      rewardType: 'XP',
      progress: 1,
      target: 1,
      status: 'completed',
      tag: 'Career',
      icon: '🎓'
    }
  ]);

  // Simulate timer
  useEffect(() => {
    const interval = setInterval(() => {
      // Mock countdown logic
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleClaim = (id) => {
    setQuests(prev => prev.map(q => q.id === id ? { ...q, status: 'claimed' } : q));
    toast.success('Reward claimed! +XP added to your profile.', {
      icon: '🎁',
      style: { borderRadius: '15px', background: '#333', color: '#fff' }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Streak Card */}
        <div className="bg-gradient-to-br from-orange-500 to-rose-600 rounded-2xl p-4 text-white shadow-lg shadow-orange-500/20 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest opacity-80">Active Streak</div>
            <div className="text-2xl font-black flex items-center gap-2">
              <Flame size={24} className="fill-current" />
              {streak} Days
            </div>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
             <Trophy size={20} />
          </div>
        </div>

        {/* Currency Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Available XP</div>
            <div className="text-2xl font-black text-white flex items-center gap-2">
              <Coins size={20} className="text-yellow-500" />
              {points}
            </div>
          </div>
          <div className="text-right">
             <div className="text-[10px] font-black text-slate-500 uppercase">Tier</div>
             <div className="text-xs font-black text-indigo-400">GOLD II</div>
          </div>
        </div>

        {/* Reset Timer */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Next Reset</div>
            <div className="text-2xl font-black text-white flex items-center gap-2">
              <Clock size={20} className="text-indigo-400" />
              {timer}
            </div>
          </div>
          <div className="w-2 h-10 bg-slate-700/50 rounded-full overflow-hidden">
             <div className="w-full bg-indigo-500 h-1/3 rounded-full" />
          </div>
        </div>
      </div>

      {/* Quests List */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
           <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-2">
             <Star className="text-yellow-500 fill-yellow-500" size={18} />
             Daily Objectives
           </h3>
           <span className="text-xs font-bold text-slate-400">Complete all for a Bonus Chest 📦</span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {quests.map((quest) => (
            <div key={quest.id} className={`p-6 flex items-center gap-6 transition-colors ${quest.status === 'completed' ? 'bg-slate-50/50 dark:bg-slate-900/20' : ''}`}>
              {/* Icon */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-inner ${
                quest.status === 'completed' || quest.status === 'claimed' 
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' 
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-400'
              }`}>
                {quest.status === 'claimed' ? <CheckCircle2 size={28} /> : quest.icon}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                   <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 uppercase tracking-wider">{quest.tag}</span>
                   {quest.status === 'completed' && <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 uppercase tracking-wider">Ready to Claim</span>}
                </div>
                <h4 className={`text-base font-black ${quest.status === 'claimed' ? 'text-slate-400 dark:text-slate-600 line-through' : 'text-slate-800 dark:text-white'}`}>
                  {quest.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{quest.desc}</p>
                
                {/* Progress Bar */}
                {quest.status !== 'claimed' && (
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(quest.progress / quest.target) * 100}%` }}
                        className={`h-full rounded-full ${quest.status === 'completed' ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      />
                    </div>
                    <span className="text-[10px] font-black text-slate-400">{quest.progress}/{quest.target}</span>
                  </div>
                )}
              </div>

              {/* Action */}
              <div className="flex-shrink-0">
                {quest.status === 'claimed' ? (
                  <div className="flex items-center gap-1 text-xs font-black text-emerald-500">
                     +{quest.reward} {quest.rewardType}
                  </div>
                ) : quest.status === 'completed' ? (
                  <button 
                    onClick={() => handleClaim(quest.id)}
                    className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
                  >
                    Claim Reward
                  </button>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-xs font-black text-indigo-500 dark:text-indigo-400 mb-2">
                       <Zap size={12} className="fill-current" />
                       {quest.reward} {quest.rewardType}
                    </div>
                    <button className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-400 hover:text-indigo-500 transition-colors">
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:divide-slate-700 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                 <Lock size={16} className="text-yellow-600" />
              </div>
              <div>
                 <div className="text-xs font-black text-slate-700 dark:text-white">Weeky Legendary Quest</div>
                 <div className="text-[10px] text-slate-500">Unlocks after 5 more daily completions</div>
              </div>
           </div>
           <button className="text-xs font-black text-indigo-500 flex items-center gap-1 hover:underline">
             View All Quests <ArrowRight size={12} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default DailyQuests;
