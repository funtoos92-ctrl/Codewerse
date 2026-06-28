import React, { useState, useEffect } from 'react';
import { Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StreakBadge = ({ streak = 0, isHoveredContent = "Keep your daily streak alive!" }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [animateFlame, setAnimateFlame] = useState(false);

  // Trigger animation if streak > 0 on load
  useEffect(() => {
    if (streak > 0) {
      setAnimateFlame(true);
      setTimeout(() => setAnimateFlame(false), 2000);
    }
  }, [streak]);

  return (
    <div 
      className="relative flex items-center gap-1.5 cursor-pointer bg-slate-800/80 hover:bg-slate-700/80 transition-colors px-3 py-1.5 rounded-full border border-slate-700 shadow-md"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <motion.div
        animate={animateFlame ? {
          scale: [1, 1.3, 1],
          rotate: [0, -10, 10, -10, 10, 0],
        } : {}}
        transition={{ duration: 1, ease: "easeInOut" }}
      >
        <Flame 
          size={20} 
          className={streak > 0 ? "text-orange-500 fill-orange-500" : "text-gray-500"} 
        />
      </motion.div>
      <span className={`font-bold ${streak > 0 ? 'text-white' : 'text-gray-400'}`}>
        {streak}
      </span>

      {/* Tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl z-50 text-sm text-center"
          >
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 border-8 border-transparent border-b-slate-900"></div>
            <p className="text-white font-medium mb-1">{streak} Day Streak!</p>
            <p className="text-slate-400 text-xs">{isHoveredContent}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StreakBadge;
