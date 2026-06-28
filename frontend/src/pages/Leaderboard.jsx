import React, { useState, useEffect, lazy, Suspense } from 'react';
import { leaderboardAPI } from '../services/api';
import { Trophy, Medal, TrendingUp, Filter, Search, User, Award, ArrowUp, ArrowDown, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
const GalaxyLeaderboard = lazy(() => import('../components/three/GalaxyLeaderboard'));

const Leaderboard = ({ isDashboard = false }) => {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFrame, setTimeFrame] = useState('all-time');
  const [climbData, setClimbData] = useState(null);
  const [showHallOfFame, setShowHallOfFame] = useState(false);
  const [legends, setLegends] = useState([]);

  useEffect(() => {
    fetchRankings();
    fetchClimbData();
    fetchLegends();
  }, [timeFrame]);

  const fetchRankings = async () => {
    setLoading(true);
    try {
      const res = await leaderboardAPI.getRankings({ timeFrame });
      setRankings(res.topUsers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClimbData = async () => {
    try {
      const res = await leaderboardAPI.getClimbProgress();
      setClimbData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLegends = async () => {
    try {
      const res = await leaderboardAPI.getHallOfFame();
      setLegends(res.legends);
    } catch (err) {
      console.error(err);
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 0) return <Trophy className="text-amber-400" size={24} />;
    if (rank === 1) return <Medal className="text-slate-400" size={24} />;
    if (rank === 2) return <Medal className="text-amber-600" size={24} />;
    return <span className="text-slate-400 font-black">#{rank + 1}</span>;
  };

  return (
    <div className={`space-y-6 animate-fadeIn ${!isDashboard ? 'min-h-screen pt-24 pb-12 px-6 bg-slate-50 dark:bg-slate-900' : ''}`}>
      <div className={!isDashboard ? "max-w-6xl mx-auto" : ""}>
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-1">Global Leaderboard</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium italic">Compete with the world's best developers. Build your DevScore.</p>
          </div>
          <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
             {['weekly', 'monthly', 'all-time'].map((t) => (
               <button
                 key={t}
                 onClick={() => setTimeFrame(t)}
                 className={`px-6 py-2 rounded-xl text-sm font-black capitalize transition-all ${timeFrame === t ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 {t}
               </button>
             ))}
          </div>
        </div>

        {/* Galaxy 3D View */}
        <Suspense fallback={null}>
          <GalaxyLeaderboard rankings={rankings} />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Leaderboard Table */}
          <div className="lg:col-span-2">
             <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead>
                          <tr className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-700">
                             <th className="px-6 py-4 text-xs font-black text-gray-500 dark:text-slate-400 uppercase tracking-wider">Rank</th>
                             <th className="px-6 py-4 text-xs font-black text-gray-500 dark:text-slate-400 uppercase tracking-wider">Developer</th>
                             <th className="px-6 py-4 text-xs font-black text-gray-500 dark:text-slate-400 uppercase tracking-wider">DevScore</th>
                             <th className="px-6 py-4 text-xs font-black text-gray-500 dark:text-slate-400 uppercase tracking-wider text-right">Karma</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                         {loading ? (
                           [1, 2, 3, 4, 5].map(i => (
                             <tr key={i} className="animate-pulse">
                                <td colSpan={4} className="px-6 py-4"><div className="h-10 bg-slate-50 rounded-xl" /></td>
                             </tr>
                           ))
                         ) : rankings.map((user, idx) => (
                           <motion.tr 
                              key={user._id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className={`hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${idx < 3 ? 'bg-indigo-50/30 dark:bg-indigo-900/10' : ''}`}
                           >
                              <td className="px-6 py-5 whitespace-nowrap">
                                 <div className="flex items-center justify-center w-10">
                                   {getRankBadge(idx)}
                                 </div>
                              </td>
                              <td className="px-6 py-5">
                                 <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-500 overflow-hidden ring-2 ring-white dark:ring-slate-800">
                                       {user.profilePicture ? <img src={user.profilePicture} alt="" className="w-full h-full object-cover" /> : <User size={22}/>}
                                    </div>
                                    <div>
                                       <div className="text-base font-black text-slate-900 dark:text-white">{user.name}</div>
                                       <div className="text-xs font-bold text-indigo-500 dark:text-indigo-400 uppercase">{user.level || 'Novice'}</div>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-6 py-5">
                                 <div className="flex items-center gap-2">
                                    <span className="text-base font-black text-slate-700 dark:text-slate-300">{user.stats?.averageDevScore || 0}</span>
                                    {idx % 5 === 0 && <span className="inline-flex items-center text-emerald-500 dark:text-emerald-400 text-xs font-bold"><ArrowUp size={12} className="mr-0.5" /> 2.4</span>}
                                 </div>
                              </td>
                              <td className="px-6 py-5 text-right">
                                 <div className="inline-flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-3.5 py-1.5 rounded-full text-sm font-black ring-1 ring-amber-100 dark:ring-amber-800">
                                    <Award size={16} />
                                    {user.karmaPoints || 0}
                                 </div>
                              </td>
                           </motion.tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-8">
             {/* Progress Tracker */}
             {climbData && (
                <div className="bg-slate-900 dark:bg-slate-800 rounded-xl p-6 text-white shadow-lg">
                   <h3 className="text-lg font-black mb-1 flex items-center gap-2">
                      <TrendingUp size={20} className="text-indigo-400" />
                      Climb the Ranks
                   </h3>
                   <p className="text-slate-400 text-sm font-medium mb-6">Current: <span className="text-indigo-400 font-bold">Top 10%</span> of Community</p>
                   
                   <div className="space-y-6">
                      <div>
                         <div className="flex justify-between text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                            <span>Next Tier: Senior</span>
                            <span>{climbData.currentScore}/{climbData.nextRankScore}</span>
                         </div>
                         <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${climbData.progress}%` }}
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                            />
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                         <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                            <p className="text-xs font-black text-slate-500 uppercase mb-1">Weekly Streak</p>
                            <span className="text-2xl font-black">🔥 4 Days</span>
                         </div>
                         <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                            <p className="text-xs font-black text-slate-500 uppercase mb-1">Global Pos</p>
                            <span className="text-2xl font-black">#412</span>
                         </div>
                      </div>
                   </div>
                </div>
             )}

             {/* Top 3 UI */}
             <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
                <h4 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-6">Weekly MVPs</h4>
                <div className="space-y-4">
                   {rankings.slice(0, 3).map((user, i) => (
                     <div key={user._id} className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black ${i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-100 text-slate-500' : 'bg-amber-50 text-amber-700'}`}>
                           {i + 1}
                        </div>
                        <div className="flex-1">
                           <div className="text-base font-black text-indigo-600 dark:text-indigo-400">{user.name}</div>
                           <div className="text-xs font-bold text-slate-400">{user.karmaPoints} Karma</div>
                        </div>
                        <div className="text-indigo-600 font-black text-base">
                           {user.stats?.averageDevScore}
                        </div>
                     </div>
                   ))}
                </div>
                 <button 
                    onClick={() => setShowHallOfFame(true)}
                    className="w-full mt-8 py-3 rounded-2xl border-2 border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm font-black hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                 >
                    View Hall of Fame
                 </button>
              </div>
           </div>
         </div>
       </div>

       {/* Hall of Fame Modal */}
       <AnimatePresence>
          {showHallOfFame && (
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md"
            >
               <motion.div 
                  initial={{ scale: 0.9, y: 50 }}
                  animate={{ scale: 1, y: 0 }}
                  className="bg-slate-900 text-white w-full max-w-4xl max-h-[85vh] rounded-[2.5rem] overflow-hidden shadow-[0_0_50px_rgba(99,102,241,0.3)] border border-indigo-500/30 flex flex-col"
               >
                  <div className="p-10 pb-6 flex justify-between items-start shrink-0">
                     <div>
                        <h3 className="text-4xl font-black bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent flex items-center gap-3">
                           <Award size={40} className="text-amber-400" />
                           Hall of Fame
                        </h3>
                        <p className="text-slate-400 font-medium mt-2">Legendary developers who have mastered the art of code.</p>
                     </div>
                     <button onClick={() => setShowHallOfFame(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 transition-colors">
                        <X size={28} />
                     </button>
                  </div>

                  <div className="flex-1 overflow-y-auto px-10 pb-10 custom-scrollbar">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {legends.map((legend, idx) => (
                          <motion.div 
                             key={legend._id}
                             initial={{ opacity: 0, x: -20 }}
                             animate={{ opacity: 1, x: 0 }}
                             transition={{ delay: idx * 0.1 }}
                             className="group bg-gradient-to-br from-white/5 to-transparent border border-white/10 p-6 rounded-[2rem] hover:border-amber-400/50 transition-all flex items-center gap-6"
                          >
                             <div className="relative">
                                <div className="w-20 h-20 rounded-2xl bg-slate-800 overflow-hidden ring-4 ring-amber-400/20 group-hover:ring-amber-400/40 transition-all">
                                   {legend.profilePicture ? <img src={legend.profilePicture} className="w-full h-full object-cover" /> : <User size={40} className="m-auto mt-5 text-slate-600" />}
                                </div>
                                <div className="absolute -top-2 -right-2 bg-amber-400 text-slate-900 w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shadow-xl">
                                   #{idx + 1}
                                </div>
                             </div>
                             
                             <div className="flex-1">
                                <div className="text-xl font-black mb-1 group-hover:text-amber-400 transition-colors">{legend.name}</div>
                                <div className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-3">{legend.level || 'Elder Legend'}</div>
                                <div className="flex gap-4">
                                   <div>
                                      <p className="text-[10px] font-black text-slate-500 uppercase mb-0.5">DevScore</p>
                                      <p className="text-lg font-black text-white">{legend.stats?.averageDevScore}</p>
                                   </div>
                                   <div className="border-l border-white/10 pl-4">
                                      <p className="text-[10px] font-black text-slate-500 uppercase mb-0.5">Karma</p>
                                      <p className="text-lg font-black text-white">{legend.karmaPoints}</p>
                                   </div>
                                </div>
                             </div>
                             
                             <Trophy size={32} className="text-white/5 group-hover:text-amber-400/20 transition-colors" />
                          </motion.div>
                        ))}
                     </div>
                  </div>
                  
                  <div className="p-8 bg-black/40 border-t border-white/5 text-center shrink-0">
                     <p className="text-slate-500 text-sm font-medium italic">"Great code isn't written; it's rewritten." — These legends know the way.</p>
                  </div>
               </motion.div>
            </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
};

export default Leaderboard;
