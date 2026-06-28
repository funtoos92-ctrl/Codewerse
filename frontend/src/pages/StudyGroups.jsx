import React, { useState, useEffect, useRef } from 'react';
import { groupAPI } from '../services/api';
import { io } from 'socket.io-client';
import { 
  Users, Plus, Search, MessageCircle, Settings, Shield,
  Target, TrendingUp, Users2, Send, ChevronRight, X, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StudyGroups = ({ isDashboard = false }) => {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [message, setMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const socketRef = useRef();
  const chatEndRef = useRef();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchGroups();
    
    const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
    socketRef.current = io(socketUrl);
    
    socketRef.current.on('receive_message', (data) => {
      if (selectedGroup && data.groupId === selectedGroup._id) {
        setChatMessages(prev => [...prev, data]);
      }
    });

    return () => socketRef.current.disconnect();
  }, [selectedGroup]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await groupAPI.getGroups({ mine: true });
      setGroups(res.groups);
      if (res.groups.length > 0 && !selectedGroup) {
        handleSelectGroup(res.groups[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectGroup = (group) => {
    setSelectedGroup(group);
    setChatMessages([]); // In real app, fetch history
    socketRef.current.emit('join_group', group._id);
  };

  const sendMessage = () => {
    if (!message.trim() || !selectedGroup) return;
    const msgData = {
      groupId: selectedGroup._id,
      message,
      senderId: user._id,
      senderName: user.name,
      createdAt: new Date()
    };
    socketRef.current.emit('send_message', msgData);
    setChatMessages(prev => [...prev, msgData]);
    setMessage('');
  };

  return (
    <div className={`animate-fadeIn flex flex-col ${!isDashboard ? 'h-screen pt-24 bg-slate-50 dark:bg-slate-900' : 'h-[calc(100vh-140px)]'}`}>
      <div className={`flex-1 flex gap-6 pb-6 overflow-hidden ${!isDashboard ? 'max-w-7xl mx-auto w-full px-6' : ''}`}>
        
        {/* Sidebar: Groups List */}
        <div className="w-80 flex flex-col bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden">
           <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                 <Users2 size={24} className="text-indigo-600" />
                 Groups
              </h2>
              <button 
                 onClick={() => setShowCreateModal(true)}
                 className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
              >
                 <Plus size={20} />
              </button>
           </div>
           
           <div className="p-4">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                 <input 
                    type="text" 
                    placeholder="Search groups..." 
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
                 />
              </div>
           </div>

           <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
              {groups.map(group => (
                <button
                   key={group._id}
                   onClick={() => handleSelectGroup(group)}
                   className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${selectedGroup?._id === group._id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'hover:bg-slate-50 text-slate-600'}`}
                >
                   <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black ${selectedGroup?._id === group._id ? 'bg-white/20' : 'bg-slate-100 text-slate-400'}`}>
                      {group.name[0]}
                   </div>
                   <div className="text-left flex-1 min-w-0">
                      <div className="text-sm font-black truncate">{group.name}</div>
                      <div className={`text-[10px] font-bold uppercase ${selectedGroup?._id === group._id ? 'text-indigo-200' : 'text-slate-400'}`}>
                         {group.members.length} Members
                      </div>
                   </div>
                   <ChevronRight size={16} className={selectedGroup?._id === group._id ? 'text-indigo-200' : 'text-slate-300'} />
                </button>
              ))}
           </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col gap-6 overflow-hidden">
           {selectedGroup ? (
             <>
                {/* Header Info */}
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm flex items-center justify-between">
                   <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-3xl font-black text-white">
                         {selectedGroup.name[0]}
                      </div>
                      <div>
                         <h3 className="text-2xl font-black text-slate-800 dark:text-white">{selectedGroup.name}</h3>
                         <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{selectedGroup.description || 'No description provided.'}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <div className="flex -space-x-3">
                         {selectedGroup.members.slice(0, 3).map((m, i) => (
                           <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 overflow-hidden">
                              {m.userId.profilePicture ? <img src={m.userId.profilePicture} className="w-full h-full object-cover" /> : m.userId.name?.[0]}
                           </div>
                         ))}
                         {selectedGroup.members.length > 3 && (
                           <div className="w-10 h-10 rounded-full border-4 border-white bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600">
                              +{selectedGroup.members.length - 3}
                           </div>
                         )}
                      </div>
                      <button className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-slate-600 transition-colors">
                         <Settings size={20} />
                      </button>
                   </div>
                </div>

                <div className="flex-1 flex gap-6 overflow-hidden">
                   {/* Chat Section */}
                   <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm flex flex-col overflow-hidden">
                      <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                         <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-widest">
                            <MessageCircle size={14} /> 
                            Group Chat
                         </div>
                         <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Online
                         </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                         {chatMessages.map((msg, i) => (
                           <div key={i} className={`flex ${msg.senderId === user._id ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[70%] ${msg.senderId === user._id ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-none' : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-2xl rounded-tl-none'} p-4 shadow-sm`}>
                                 {msg.senderId !== user._id && <div className="text-[10px] font-black text-indigo-400 uppercase mb-1">{msg.senderName}</div>}
                                 <p className="text-sm font-medium">{msg.message}</p>
                                 <div className={`text-[9px] mt-2 font-bold ${msg.senderId === user._id ? 'text-indigo-200' : 'text-slate-400'}`}>
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                 </div>
                              </div>
                           </div>
                         ))}
                         <div ref={chatEndRef} />
                      </div>

                      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                         <div className="flex gap-2">
                            <input 
                               type="text" 
                               value={message}
                               onChange={(e) => setMessage(e.target.value)}
                               onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                               placeholder="Type your message..." 
                               className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm dark:text-white"
                            />
                            <button 
                               onClick={sendMessage}
                               className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-95"
                            >
                               <Send size={20} />
                            </button>
                         </div>
                      </div>
                   </div>

                   {/* Stats & Challenges Section */}
                   <div className="w-80 space-y-6">
                      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
                         <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Group Milestone</h4>
                         <div className="text-center mb-6">
                            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-8 border-indigo-50 relative mb-4">
                               <div className="text-2xl font-black text-indigo-600">65%</div>
                               <svg className="absolute inset-0 w-full h-full -rotate-90">
                                  <circle cx="48" cy="48" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-indigo-500" strokeDasharray="251.2" strokeDashoffset="87.9" strokeLinecap="round" />
                               </svg>
                            </div>
                            <h5 className="text-sm font-black text-slate-800 mb-1">Challenge Sprint</h5>
                            <p className="text-[10px] text-slate-500 font-bold">14/20 Challenges Completed</p>
                         </div>
                         <div className="space-y-3">
                            <div className="flex items-center justify-between text-[11px] font-bold bg-slate-50 p-3 rounded-xl">
                               <span className="text-slate-500">Target</span>
                               <span className="text-slate-800">20 Problems</span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold bg-slate-50 p-3 rounded-xl">
                               <span className="text-slate-500">Days Left</span>
                               <span className="text-amber-600">3 Days</span>
                            </div>
                         </div>
                      </div>

                      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
                         <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Top Contributors</h4>
                         <div className="space-y-4">
                            {selectedGroup.members.slice(0, 3).map((m, i) => (
                              <div key={i} className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs font-black">
                                    #{i+1}
                                 </div>
                                 <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex-1">{m.userId.name}</span>
                                 <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">480</span>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>
             </>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm text-center p-12">
                <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/30 rounded-[40px] flex items-center justify-center text-indigo-500 mb-6 rotate-12 shadow-inner">
                   <Users size={48} className="-rotate-12" />
                </div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Select a Study Group</h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-sm font-medium">Connect with other developers, share challenge progress, and learn together in real-time.</p>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all hover:-translate-y-1"
                >
                   Find a Group
                </button>
             </div>
           )}
        </div>
      </div>

       {/* Create Group Modal */}
       <AnimatePresence>
          {showCreateModal && (
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm"
            >
               <motion.div 
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="bg-white dark:bg-slate-800 w-full max-w-md rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700"
               >
                  <div className="p-8 pb-0 flex justify-between items-center">
                     <h3 className="text-2xl font-black text-slate-900 dark:text-white">Create Study Group</h3>
                     <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-400">
                        <X size={24} />
                     </button>
                  </div>
                  <div className="p-8 space-y-6">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Group Name</label>
                        <input type="text" placeholder="e.g. React Ninjas" className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-50 dark:border-slate-700 rounded-xl px-5 py-4 text-sm font-bold focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 transition-all outline-none dark:text-white" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Focus Area</label>
                        <select className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-50 dark:border-slate-700 rounded-xl px-5 py-4 text-sm font-bold focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 transition-all outline-none dark:text-white">
                           <option>Algorithms & DS</option>
                           <option>Web Development</option>
                           <option>System Design</option>
                        </select>
                     </div>
                     <button className="w-full bg-slate-900 dark:bg-indigo-600 text-white py-5 rounded-xl font-black shadow-xl hover:scale-[1.02] transition-all mt-4">
                        Launch Group
                     </button>
                  </div>
               </motion.div>
            </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
};

export default StudyGroups;
