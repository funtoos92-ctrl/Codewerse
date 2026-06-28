import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, Trophy, Flame, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Icons based on notification type
const getIcon = (type) => {
  switch (type) {
    case 'achievement': return <Trophy className="text-yellow-500" size={18} />;
    case 'reminder': return <Flame className="text-orange-500" size={18} />;
    case 'warning': return <AlertTriangle className="text-red-500" size={18} />;
    case 'summary': return <CheckCircle className="text-green-500" size={18} />;
    default: return <Bell className="text-blue-500" size={18} />;
  }
};

const NotificationCenter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'reminder', title: 'Daily Challenge', message: 'Your new daily challenge is waiting!', read: false, createdAt: new Date().toISOString() },
    { id: 2, type: 'achievement', title: 'Badge Unlocked', message: 'You earned the "First Blood" badge.', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() }
  ]);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    // Here we'd map to API: post /api/gamification/notifications/read
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-slate-800 transition-colors text-slate-300 hover:text-white"
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-slate-900">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700/50 rounded-xl shadow-2xl overflow-hidden z-50 backdrop-blur-xl"
          >
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/20">
              <h3 className="font-semibold text-white flex items-center gap-2">
                Notifications
                {unreadCount > 0 && <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full">{unreadCount} new</span>}
              </h3>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  Mark all as read
                </button>
              )}
            </div>
            
            <div className="max-h-[350px] overflow-y-auto w-full custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <Bell size={32} className="mx-auto mb-3 opacity-20" />
                  <p className="text-sm">No new notifications</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`p-4 border-b border-slate-800/50 flex gap-3 hover:bg-slate-800/50 transition-colors w-full cursor-pointer ${!notif.read ? 'bg-indigo-900/10' : ''}`}
                    onClick={() => {
                        // Mark single as read here ideally
                    }}
                  >
                    <div className="mt-1 flex-shrink-0">
                      {getIcon(notif.type)}
                    </div>
                    <div>
                      <h4 className={`text-sm font-medium ${!notif.read ? 'text-white' : 'text-slate-300'}`}>
                        {notif.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        {notif.message}
                      </p>
                      <span className="text-[10px] text-slate-500 mt-1 block">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {!notif.read && (
                      <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 ml-auto flex-shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;
