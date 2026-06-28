import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { io } from 'socket.io-client';
import {
  Users, Copy, Check, ArrowLeft, Send, Loader2, Circle,
  Plus, Code2, MessageSquare, Settings2, ChevronDown,
  Zap, Share2, Crown, Wifi, WifiOff, X,
  Play, StopCircle, Moon
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Constants ────────────────────────────────────────────────── */
const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript', starter: '// Collaborative JavaScript Session\nfunction solution() {\n  // Start coding here...\n}\n' },
  { value: 'typescript', label: 'TypeScript', starter: '// Collaborative TypeScript Session\nfunction solution(): void {\n  // Start coding here...\n}\n' },
  { value: 'python', label: 'Python', starter: '# Collaborative Python Session\ndef solution():\n    # Start coding here...\n    pass\n' },
  { value: 'java', label: 'Java', starter: 'public class Solution {\n    public static void main(String[] args) {\n        // Start coding here...\n    }\n}\n' },
  { value: 'cpp', label: 'C++', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Start coding here...\n    return 0;\n}\n' },
  { value: 'csharp', label: 'C#', starter: 'using System;\n\nclass Program {\n    static void Main() {\n        // Start coding here...\n    }\n}\n' },
  { value: 'go', label: 'Go', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n    // Start coding here...\n}\n' },
  { value: 'rust', label: 'Rust', starter: 'fn main() {\n    // Start coding here...\n}\n' },
  { value: 'php', label: 'PHP', starter: '<?php\n\n// Start coding here...\n' },
  { value: 'ruby', label: 'Ruby', starter: '# Start coding here...\n' },
  { value: 'swift', label: 'Swift', starter: 'import Foundation\n\n// Start coding here...\n' },
  { value: 'kotlin', label: 'Kotlin', starter: 'fun main() {\n    // Start coding here...\n}\n' },
  { value: 'sql', label: 'SQL', starter: '-- Start coding here...\nSELECT * FROM users;\n' },
  { value: 'r', label: 'R', starter: '# Start coding here...\n' },
  { value: 'perl', label: 'Perl', starter: '#!/usr/bin/perl\nuse strict;\nuse warnings;\n\n# Start coding here...\n' },
  { value: 'haskell', label: 'Haskell', starter: 'main :: IO ()\nmain = putStrLn "Hello, World!"\n' },
  { value: 'scala', label: 'Scala', starter: 'object Main extends App {\n  // Start coding here...\n}\n' },
  { value: 'lua', label: 'Lua', starter: '-- Start coding here...\n' }
];

const USER_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6'];

/* ── Util ─────────────────────────────────────────────────────── */
const randId = () => Math.random().toString(36).slice(2, 8).toUpperCase();

/* ── Participant Avatar ───────────────────────────────────────── */
const Avatar = ({ name, color, isOwner, isTyping, size = 'md' }) => {
  const sz = size === 'sm' ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs';
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        className={`${sz} rounded-full flex items-center justify-center font-black text-white ring-2 ring-white dark:ring-slate-800 relative flex-shrink-0`}
        style={{ backgroundColor: color }}
        title={name}
      >
        {name?.charAt(0)?.toUpperCase() || '?'}
        {isOwner && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full flex items-center justify-center">
            <Crown size={7} className="text-yellow-900" />
          </div>
        )}
        {isTyping && (
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white dark:border-slate-800 animate-pulse" />
        )}
      </div>
    </div>
  );
};

/* ── Chat Message ─────────────────────────────────────────────── */
const ChatMessage = ({ msg, isMe, userColor }) => (
  <div className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
    <div
      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white flex-shrink-0"
      style={{ backgroundColor: userColor || '#6366f1' }}
    >
      {msg.sender?.charAt(0) || '?'}
    </div>
    <div className={`max-w-[80%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
      {!isMe && <span className="text-[10px] text-slate-400 font-medium mb-0.5 px-1">{msg.sender}</span>}
      <div className={`px-3 py-2 rounded-2xl text-xs leading-relaxed ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-600 rounded-tl-none'}`}>
        {msg.text}
      </div>
      <span className="text-[9px] text-slate-400 mt-0.5 px-1">{msg.time}</span>
    </div>
  </div>
);

/* ── Room Lobby ───────────────────────────────────────────────── */
const RoomLobby = ({ onJoin, onCreate, user }) => {
  const [mode, setMode] = useState('create'); // create | join
  const [roomCode, setRoomCode] = useState('');
  const [lang, setLang] = useState('javascript');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const code = randId();
    onCreate({ roomId: code, language: lang });
    setLoading(false);
  };

  const handleJoin = async () => {
    if (!roomCode.trim()) return toast.error('Enter a room code!');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    onJoin({ roomId: roomCode.trim().toUpperCase(), language: lang });
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Hero */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-500 to-purple-600 shadow-2xl shadow-indigo-500/30 mb-5">
            <Users className="text-white" size={36} />
          </div>
          <h2 className="text-4xl font-black text-slate-800 dark:text-white">Collab Studio</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Real-time collaborative code editing</p>
        </div>

        {/* Features row */}
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { icon: '⚡', title: 'Real-time', desc: 'Instant sync' },
            { icon: '👥', title: 'Multi-user', desc: 'Up to 8 devs' },
            { icon: '💬', title: 'Chat', desc: 'Inline chat' },
          ].map(f => (
            <div key={f.title} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
              <div className="text-xl mb-1">{f.icon}</div>
              <div className="text-xs font-black text-slate-700 dark:text-slate-300">{f.title}</div>
              <div className="text-[10px] text-slate-400">{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setMode('create')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${mode === 'create' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400'}`}
          >
            + Create Room
          </button>
          <button
            onClick={() => setMode('join')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${mode === 'join' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400'}`}
          >
            → Join Room
          </button>
        </div>

        {/* Form */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-sm">
          {mode === 'join' ? (
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Room Code</label>
              <input
                type="text"
                value={roomCode}
                onChange={e => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                placeholder="Enter 6-character code..."
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-black tracking-widest text-center dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Language</label>
              <div className="grid grid-cols-2 gap-2">
                {LANGUAGES.map(l => (
                  <button
                    key={l.value}
                    onClick={() => setLang(l.value)}
                    className={`py-2.5 rounded-xl text-sm font-bold transition-all ${lang === l.value ? 'bg-indigo-600 text-white shadow' : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-indigo-600'}`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={mode === 'create' ? handleCreate : handleJoin}
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-base shadow-xl shadow-indigo-500/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : mode === 'create' ? <><Plus size={18} /> Create Room</> : <><Users size={18} /> Join Room</>}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Main ColabEditor ─────────────────────────────────────────── */
const CollabEditor = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Session state
  const [phase, setPhase] = useState('lobby'); // lobby | session
  const [roomId, setRoomId] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [isOwner, setIsOwner] = useState(false);
  const [code, setCode] = useState('');
  const [connected, setConnected] = useState(false);

  // Participants
  const [participants, setParticipants] = useState([]);
  const myColor = useRef(USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)]);

  // Chat
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(true);
  const chatRef = useRef(null);
  const inputRef = useRef(null);

  // Socket
  const socketRef = useRef(null);
  const isBroadcasting = useRef(false);

  // Copied state
  const [copied, setCopied] = useState(false);

  // Current user's typing debounce
  const typingTimeout = useRef(null);

  const myName = user?.name || 'Guest';

  /* ── Connect & Join ───────────────────────────────────────────── */
  const joinRoom = useCallback(({ roomId: id, language: lang, isNew }) => {
    const starter = LANGUAGES.find(l => l.value === lang)?.starter || '';
    setRoomId(id);
    setLanguage(lang);
    setIsOwner(!!isNew);
    setCode(starter);
    setPhase('session');

    // Try to connect socket
    try {
      const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
        timeout: 5000,
      });

      socket.on('connect', () => {
        setConnected(true);
        socket.emit('join_collab_room', { roomId: id, userName: myName, color: myColor.current, language: lang });
      });

      socket.on('disconnect', () => setConnected(false));

      socket.on('collab_state', ({ code: remoteCode, participants: remoteParticipants }) => {
        if (remoteCode && !isNew) setCode(remoteCode);
        setParticipants(remoteParticipants || []);
      });

      socket.on('collab_code_change', ({ code: newCode, senderId }) => {
        if (senderId !== socket.id) {
          isBroadcasting.current = true;
          setCode(newCode);
          setTimeout(() => { isBroadcasting.current = false; }, 50);
        }
      });

      socket.on('collab_participants', (parts) => setParticipants(parts));

      socket.on('collab_message', (msg) => {
        setMessages(prev => [...prev, msg]);
      });

      socket.on('collab_typing', ({ userName, isTyping }) => {
        setParticipants(prev => prev.map(p => p.name === userName ? { ...p, isTyping } : p));
      });

      socketRef.current = socket;
    } catch (e) {
      // Socket not available — run in local-only mode
      setConnected(false);
      toast('Running in local mode — invite others to join with the room code!', { icon: 'ℹ️' });
    }

    // Simulate some participants in demo mode
    setParticipants([
      { id: 'self', name: myName, color: myColor.current, isOwner: !!isNew, isTyping: false },
    ]);

    addSystemMsg(`Room ${id} created! Share the room code to invite collaborators.`);
  }, [myName]);

  const addSystemMsg = (text) => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      sender: 'System',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSystem: true,
    }]);
  };

  /* ── Code change handler ─────────────────────────────────────── */
  const handleCodeChange = useCallback((value) => {
    setCode(value || '');
    if (socketRef.current?.connected && !isBroadcasting.current) {
      socketRef.current.emit('collab_code_change', { roomId, code: value });
      // Typing indicator
      socketRef.current.emit('collab_typing', { roomId, userName: myName, isTyping: true });
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => {
        socketRef.current?.emit('collab_typing', { roomId, userName: myName, isTyping: false });
      }, 1500);
    }
  }, [roomId, myName]);

  /* ── Send chat message ───────────────────────────────────────── */
  const sendMessage = () => {
    if (!chatInput.trim()) return;
    const msg = {
      id: Date.now(),
      sender: myName,
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      senderId: socketRef.current?.id || 'self',
    };
    setMessages(prev => [...prev, msg]);
    socketRef.current?.emit('collab_message', { roomId, ...msg });
    setChatInput('');
    inputRef.current?.focus();
  };

  /* ── Copy room code ──────────────────────────────────────────── */
  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    toast.success('Room code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── Auto-scroll chat ────────────────────────────────────────── */
  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  /* ── Cleanup socket on unmount ────────────────────────────────── */
  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  /* ── LOBBY ─────────────────────────────────────────────────────── */
  const Header = () => (
    <header className={`h-14 px-4 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b flex items-center justify-between flex-shrink-0 shadow-sm`}>
      <div className="flex items-center gap-3">
        <button
          onClick={() => { socketRef.current?.disconnect(); navigate('/dashboard'); }}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center">
          <Users className="text-white" size={16} />
        </div>
        <div>
          <h1 className="text-sm font-black text-slate-800 dark:text-white">Collab Studio</h1>
          {phase === 'session' && <p className="text-[10px] text-slate-400 font-medium">Room: <span className="font-black text-indigo-600 dark:text-indigo-400">{roomId}</span></p>}
        </div>
      </div>

      {phase === 'session' && (
        <div className="flex items-center gap-2">
          {/* Connection status */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${connected ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
            <Circle size={8} className={connected ? 'fill-emerald-500 text-emerald-500 animate-pulse' : 'fill-slate-400 text-slate-400'} />
            {connected ? 'Live' : 'Local'}
          </div>

          {/* Participants */}
          <div className="flex -space-x-1.5">
            {participants.slice(0, 5).map((p, i) => (
              <Avatar key={i} name={p.name} color={p.color} isOwner={p.isOwner} isTyping={p.isTyping} size="sm" />
            ))}
            {participants.length > 5 && (
              <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-600 text-[9px] font-black text-slate-600 dark:text-slate-300 flex items-center justify-center ring-2 ring-white dark:ring-slate-800">
                +{participants.length - 5}
              </div>
            )}
          </div>

          {/* Room code + copy */}
          <button onClick={copyRoomCode} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700 transition-all hover:bg-indigo-100 dark:hover:bg-indigo-900/50">
            <span className="text-xs font-black text-indigo-700 dark:text-indigo-400 tracking-widest">{roomId}</span>
            {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} className="text-indigo-500" />}
          </button>

          {/* Language selector */}
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="px-2 py-1.5 text-xs font-bold bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>

          <ThemeToggle />

          {/* Chat toggle */}
          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-2 rounded-lg transition-colors ${showChat ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
          >
            <MessageSquare size={16} />
          </button>
        </div>
      )}
      {phase === 'lobby' && <ThemeToggle />}
    </header>
  );

  if (phase === 'lobby') {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <Header />
        <RoomLobby user={user} onJoin={({ roomId, language }) => joinRoom({ roomId, language, isNew: false })} onCreate={({ roomId, language }) => joinRoom({ roomId, language, isNew: true })} />
      </div>
    );
  }

  /* ── SESSION ────────────────────────────────────────────────────── */
  return (
    <div className={`h-screen flex flex-col ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: Participants */}
        <div className={`w-52 flex-shrink-0 flex flex-col border-r ${theme === 'dark' ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'} hidden lg:flex`}>
          {/* Participants */}
          <div className="p-3 border-b border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center justify-between">
              <span>Participants</span>
              <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-full font-black">{participants.length}</span>
            </div>
            <div className="space-y-2">
              {participants.map((p, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0 relative" style={{ backgroundColor: p.color }}>
                    {p.name?.charAt(0)}
                    {p.isTyping && <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full border border-white dark:border-slate-800" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate flex items-center gap-1">
                      {p.name}
                      {p.isOwner && <Crown size={9} className="text-yellow-500 flex-shrink-0" />}
                    </div>
                    <div className="text-[9px] text-slate-400">
                      {p.isTyping ? <span className="text-emerald-500 animate-pulse">typing...</span> : 'online'}
                    </div>
                  </div>
                </div>
              ))}

              {/* Invite slot */}
              <button
                onClick={copyRoomCode}
                className="w-full flex items-center gap-2 p-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-slate-400 hover:text-indigo-500 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors text-xs font-medium"
              >
                <Plus size={13} />
                Invite with code
              </button>
            </div>
          </div>

          {/* Room info */}
          <div className="p-3 border-b border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Room</div>
            <div className="text-lg font-black text-indigo-600 dark:text-indigo-400 tracking-widest">{roomId}</div>
            <button onClick={copyRoomCode} className="mt-1 text-[10px] text-slate-400 hover:text-indigo-500 flex items-center gap-1 font-medium">
              {copied ? <Check size={10} className="text-emerald-500" /> : <Copy size={10} />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>

          {/* Tips */}
          <div className="p-3 flex-1">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Shortcuts</div>
            <div className="space-y-1.5 text-[10px] text-slate-400">
              <div className="flex justify-between"><span>Save</span><kbd className="bg-slate-100 dark:bg-slate-700 px-1 rounded">Ctrl+S</kbd></div>
              <div className="flex justify-between"><span>Format</span><kbd className="bg-slate-100 dark:bg-slate-700 px-1 rounded">Alt+F</kbd></div>
              <div className="flex justify-between"><span>Chat</span><kbd className="bg-slate-100 dark:bg-slate-700 px-1 rounded">Ctrl+/</kbd></div>
            </div>
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor toolbar */}
          <div className={`px-4 py-2 flex items-center gap-3 border-b ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} flex-shrink-0`}>
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <span className="text-xs font-bold text-slate-400 ml-2">main.{language === 'javascript' ? 'js' : language === 'python' ? 'py' : language === 'cpp' ? 'cpp' : 'java'}</span>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-medium">
                {connected ? (
                  <span className="text-emerald-500 flex items-center gap-1"><Wifi size={10} /> Syncing live</span>
                ) : (
                  <span className="text-slate-400 flex items-center gap-1"><WifiOff size={10} /> Local mode</span>
                )}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={handleCodeChange}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                padding: { top: 14 },
                cursorBlinking: 'smooth',
                renderLineHighlight: 'line',
                smoothScrolling: true,
                wordWrap: 'on',
              }}
            />
          </div>
        </div>

        {/* Chat Sidebar */}
        <AnimatePresence>
          {showChat && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex-shrink-0 flex flex-col border-l ${theme === 'dark' ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'} overflow-hidden`}
              style={{ width: 280 }}
            >
              {/* Chat header */}
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <MessageSquare size={14} className="text-indigo-500" />
                  <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">Room Chat</span>
                </div>
                <button onClick={() => setShowChat(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={14} />
                </button>
              </div>

              {/* Messages */}
              <div ref={chatRef} className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                {messages.map((msg) => (
                  msg.isSystem ? (
                    <div key={msg.id} className="text-center py-1">
                      <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-700/60 px-3 py-1 rounded-full">{msg.text}</span>
                    </div>
                  ) : (
                    <ChatMessage
                      key={msg.id}
                      msg={msg}
                      isMe={msg.sender === myName}
                      userColor={participants.find(p => p.name === msg.sender)?.color || '#6366f1'}
                    />
                  )
                ))}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    placeholder="Ask a question..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!chatInput.trim()}
                    className="w-8 h-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-colors disabled:opacity-40"
                  >
                    <Send size={13} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CollabEditor;
