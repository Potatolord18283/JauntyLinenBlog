import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket, Gamepad2, BookOpen, User, Smile, Upload, Image as ImageIcon,
  ChevronLeft, Loader2, Heart, Play, Star, Sword, Check, Palette,
  MessageCircle, Send, Trash2, Hash, Volume2, Users, UserPlus, Bell,
  X, Plus, ChevronDown, Megaphone, Lock,
} from 'lucide-react';

// ─── Storage ────────────────────────────────────────────────────────────────
const STORAGE_KEY       = 'galaxy-games-profile';
const CHAT_KEY          = 'galaxy-games-chat';
const FRIENDS_KEY       = 'galaxy-games-friends';
const ANNOUNCEMENTS_KEY = 'galaxy-games-announcements';
const OWNER_KEY         = 'galaxy-games-owner';
const OWNER_CODE        = 'HzL9P';

const loadUserData = () => {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : { favorites: [], bg: 'void' }; }
  catch { return { favorites: [], bg: 'void' }; }
};
const saveUserData = (d) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {} };

const loadChat = () => {
  try { const s = localStorage.getItem(CHAT_KEY); return s ? JSON.parse(s) : []; }
  catch { return []; }
};
const saveChat = (m) => { try { localStorage.setItem(CHAT_KEY, JSON.stringify(m)); } catch {} };

const loadAnnouncements = () => {
  try { const s = localStorage.getItem(ANNOUNCEMENTS_KEY); return s ? JSON.parse(s) : []; }
  catch { return []; }
};
const saveAnnouncements = (m) => { try { localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(m)); } catch {} };

const loadFriends = () => {
  try { const s = localStorage.getItem(FRIENDS_KEY); return s ? JSON.parse(s) : []; }
  catch { return []; }
};
const saveFriends = (f) => { try { localStorage.setItem(FRIENDS_KEY, JSON.stringify(f)); } catch {} };

const loadOwner = () => {
  try { return localStorage.getItem(OWNER_KEY) === 'true'; }
  catch { return false; }
};
const saveOwner = (v) => { try { localStorage.setItem(OWNER_KEY, String(v)); } catch {} };

// Deterministic color from name for consistent user avatars
const USER_COLORS = ['#7c3aed','#db2777','#2563eb','#059669','#d97706','#dc2626','#0891b2','#7c3aed'];
const nameColor = (name = '') => USER_COLORS[name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % USER_COLORS.length];

// ─── Page Transitions ────────────────────────────────────────────────────────
const pv = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -12, transition: { duration: 0.28, ease: 'easeIn' } },
};

// ─── Background Themes ───────────────────────────────────────────────────────
const BG_THEMES = {
  void: {
    name: 'Deep Void',
    base: '#020412',
    orbs: [
      { color: '#5b21b6', x: '-10%', y: '-15%', w: 600, blur: 140, op: 0.12 },
      { color: '#db2777', x: '80%',  y: '70%',  w: 440, blur: 110, op: 0.08 },
      { color: '#1e1b4b', x: '45%',  y: '40%',  w: 700, blur: 160, op: 0.10 },
    ],
    starColor: '#ffffff',
    preview: 'from-indigo-950 via-slate-950 to-purple-950',
  },
  nebula: {
    name: 'Nebula Storm',
    base: '#07021a',
    orbs: [
      { color: '#7c3aed', x: '-5%',  y: '-5%',  w: 700, blur: 150, op: 0.18 },
      { color: '#ec4899', x: '70%',  y: '20%',  w: 500, blur: 130, op: 0.14 },
      { color: '#2563eb', x: '20%',  y: '70%',  w: 600, blur: 140, op: 0.12 },
      { color: '#a855f7', x: '60%',  y: '65%',  w: 400, blur: 110, op: 0.10 },
    ],
    starColor: '#e0b0ff',
    preview: 'from-purple-950 via-fuchsia-950 to-blue-950',
  },
  aurora: {
    name: 'Aurora Borealis',
    base: '#010d0f',
    orbs: [
      { color: '#059669', x: '5%',   y: '-10%', w: 800, blur: 170, op: 0.15 },
      { color: '#0ea5e9', x: '60%',  y: '10%',  w: 600, blur: 140, op: 0.12 },
      { color: '#14b8a6', x: '30%',  y: '60%',  w: 500, blur: 130, op: 0.10 },
      { color: '#6ee7b7', x: '75%',  y: '75%',  w: 400, blur: 120, op: 0.08 },
    ],
    starColor: '#a7f3d0',
    preview: 'from-emerald-950 via-teal-950 to-cyan-950',
  },
  solar: {
    name: 'Solar Flare',
    base: '#0d0500',
    orbs: [
      { color: '#dc2626', x: '-5%',  y: '-5%',  w: 600, blur: 140, op: 0.18 },
      { color: '#f59e0b', x: '65%',  y: '5%',   w: 550, blur: 130, op: 0.16 },
      { color: '#ea580c', x: '25%',  y: '55%',  w: 500, blur: 140, op: 0.12 },
      { color: '#fcd34d', x: '80%',  y: '70%',  w: 380, blur: 110, op: 0.08 },
    ],
    starColor: '#fde68a',
    preview: 'from-red-950 via-orange-950 to-amber-950',
  },
  cosmic: {
    name: 'Cosmic Ocean',
    base: '#010a18',
    orbs: [
      { color: '#1d4ed8', x: '-8%',  y: '-8%',  w: 650, blur: 150, op: 0.18 },
      { color: '#0e7490', x: '70%',  y: '15%',  w: 520, blur: 130, op: 0.14 },
      { color: '#1e3a8a', x: '35%',  y: '65%',  w: 600, blur: 150, op: 0.12 },
      { color: '#38bdf8', x: '85%',  y: '80%',  w: 360, blur: 110, op: 0.09 },
    ],
    starColor: '#bae6fd',
    preview: 'from-blue-950 via-sky-950 to-cyan-950',
  },
  rose: {
    name: 'Midnight Rose',
    base: '#0d010a',
    orbs: [
      { color: '#9f1239', x: '-5%',  y: '-10%', w: 600, blur: 150, op: 0.18 },
      { color: '#be185d', x: '65%',  y: '10%',  w: 500, blur: 130, op: 0.15 },
      { color: '#7c1d6f', x: '20%',  y: '65%',  w: 550, blur: 140, op: 0.12 },
      { color: '#fb7185', x: '80%',  y: '75%',  w: 350, blur: 110, op: 0.08 },
    ],
    starColor: '#fda4af',
    preview: 'from-rose-950 via-pink-950 to-fuchsia-950',
  },
};

// ─── Star Field ──────────────────────────────────────────────────────────────
const StarField = ({ theme }) => {
  const t = BG_THEMES[theme] || BG_THEMES.void;
  const stars = useMemo(() => Array.from({ length: 100 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 1.8 + 0.4,
    delay: Math.random() * 5,
    dur: Math.random() * 4 + 2.5,
  })), []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Base */}
      <div className="absolute inset-0" style={{ background: t.base }} />
      {/* Orbs */}
      {t.orbs.map((o, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: o.x, top: o.y,
            width: o.w, height: o.w,
            background: o.color,
            filter: `blur(${o.blur}px)`,
            opacity: o.op,
          }}
          animate={{ scale: [1, 1.08, 1], opacity: [o.op, o.op * 1.3, o.op] }}
          transition={{ duration: 8 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 1.5 }}
        />
      ))}
      {/* Stars */}
      {stars.map(s => (
        <motion.div
          key={s.id}
          className="absolute rounded-full"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, background: t.starColor }}
          animate={{ opacity: [0.08, 0.9, 0.08] }}
          transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
};

// ─── Glassmorphic Card ───────────────────────────────────────────────────────
const Glass = ({ children, className = '', style = {} }) => (
  <div
    className={`relative rounded-2xl border border-white/[0.08] ${className}`}
    style={{ background: 'rgba(10,12,28,0.55)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', ...style }}
  >
    {children}
  </div>
);

// ─── Navbar ──────────────────────────────────────────────────────────────────
const Navbar = ({ currentPage, setPage, user }) => {
  const navItems = [
    { id: 'home',  label: 'Account', icon: User },
    { id: 'games', label: 'Games',   icon: Gamepad2 },
    { id: 'manga', label: 'Manga',   icon: BookOpen },
    { id: 'chat',  label: 'Chat',    icon: MessageCircle },
    { id: 'memes', label: 'Memes',   icon: Smile },
  ];
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.05]"
      style={{ background: 'rgba(2,4,18,0.75)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)' }}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <motion.button onClick={() => setPage('home')} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7c3aed,#db2777)', boxShadow: '0 0 16px rgba(124,58,237,0.5)' }}>
            <Rocket size={15} className="text-white" />
          </div>
          <span className="text-sm font-extrabold tracking-widest uppercase" style={{ background: 'linear-gradient(90deg,#c4b5fd,#e879f9,#f9a8d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Galaxy Games
          </span>
        </motion.button>

        {/* Nav */}
        <div className="hidden md:flex items-center gap-0.5 p-1 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className="relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200"
              style={{ color: currentPage === item.id ? '#fff' : 'rgba(148,163,184,0.8)' }}
            >
              {currentPage === item.id && (
                <motion.div layoutId="nav-bg" className="absolute inset-0 rounded-xl" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.12)' }} />
              )}
              <item.icon size={13} className="relative z-10" />
              <span className="relative z-10">{item.label}</span>
            </button>
          ))}
        </div>

        {/* User pill */}
        <AnimatePresence>
          {user?.name && (
            <motion.div
              initial={{ opacity: 0, x: 16, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/[0.08]"
              style={{ background: 'rgba(255,255,255,0.05)' }}
            >
              <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-800 flex items-center justify-center flex-shrink-0" style={{ boxShadow: '0 0 0 1.5px rgba(167,139,250,0.6)' }}>
                {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" /> : <User size={11} className="text-slate-400" />}
              </div>
              <span className="text-xs text-slate-200 font-semibold">{user.name}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

// ─── Background Picker ───────────────────────────────────────────────────────
const BgPicker = ({ current, onChange }) => (
  <Glass className="p-6 mt-6">
    <div className="flex items-center gap-2 mb-4">
      <Palette size={15} className="text-purple-400" />
      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Space Background</span>
    </div>
    <div className="grid grid-cols-3 gap-3">
      {Object.entries(BG_THEMES).map(([key, t]) => (
        <motion.button
          key={key}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onChange(key)}
          className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all ${current === key ? 'border-purple-400' : 'border-transparent'}`}
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${t.preview}`} />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            {current === key && (
              <div className="w-4 h-4 rounded-full bg-white/90 flex items-center justify-center">
                <Check size={10} className="text-purple-700" />
              </div>
            )}
            <span className="text-[9px] font-bold text-white/80 uppercase tracking-wider leading-tight text-center px-1">{t.name}</span>
          </div>
        </motion.button>
      ))}
    </div>
  </Glass>
);

// ─── Home Page ───────────────────────────────────────────────────────────────
const HomePage = ({ userData, setUserData }) => {
  const [tempName, setTempName]   = useState(userData?.name || '');
  const [previewUrl, setPreviewUrl] = useState(userData?.avatar || null);
  const [isSaving, setIsSaving]   = useState(false);
  const [saved, setSaved]         = useState(false);

  useEffect(() => {
    if (userData) { setTempName(userData.name || ''); setPreviewUrl(userData.avatar || null); }
  }, [userData]);

  const handleSave = async () => {
    if (!tempName.trim()) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 500));
    const updated = { ...userData, name: tempName, avatar: previewUrl, updatedAt: Date.now() };
    saveUserData(updated); setUserData(updated);
    setIsSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleBgChange = (key) => {
    const updated = { ...userData, bg: key };
    saveUserData(updated); setUserData(updated);
  };

  return (
    <motion.div variants={pv} initial="initial" animate="animate" exit="exit" className="max-w-lg mx-auto pt-6">
      {/* Page header */}
      <div className="mb-7">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Galaxy Profile</h1>
        <p className="text-slate-500 text-sm mt-0.5">Customize your identity and environment</p>
      </div>

      {/* Profile card */}
      <Glass className="p-7">
        <div className="flex flex-col items-center gap-6">
          {/* Avatar */}
          <div className="relative">
            <motion.div
              className="absolute inset-0 rounded-full opacity-60"
              style={{ background: 'conic-gradient(from 0deg, #7c3aed, #db2777, #7c3aed)', filter: 'blur(10px)', transform: 'scale(1.15)' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            />
            <div className="relative w-28 h-28 rounded-full overflow-hidden bg-slate-800/80 flex items-center justify-center" style={{ boxShadow: '0 0 0 2px rgba(124,58,237,0.5)' }}>
              {previewUrl ? <img src={previewUrl} className="w-full h-full object-cover" alt="avatar" /> : <ImageIcon size={36} className="text-slate-600" />}
            </div>
            <label className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full cursor-pointer flex items-center justify-center transition-all hover:scale-110 active:scale-95"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#db2777)', boxShadow: '0 0 14px rgba(124,58,237,0.5)' }}>
              <Upload size={15} className="text-white" />
              <input type="file" className="hidden" accept="image/*" onChange={e => {
                if (!e.target.files[0]) return;
                const r = new FileReader(); r.onloadend = () => setPreviewUrl(r.result); r.readAsDataURL(e.target.files[0]);
              }} />
            </label>
          </div>

          {/* Name field */}
          <div className="w-full">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Astronaut Alias</label>
            <input
              type="text" value={tempName} placeholder="Enter your alias..."
              onChange={e => setTempName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)' }}
              onFocus={e => e.target.style.borderColor = 'rgba(124,58,237,0.6)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
            />
          </div>

          {/* Save button */}
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={handleSave} disabled={isSaving || !tempName.trim()}
            className="w-full py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-40"
            style={{
              background: saved ? 'linear-gradient(135deg,#059669,#10b981)' : 'linear-gradient(135deg,#7c3aed,#db2777)',
              boxShadow: saved ? '0 0 24px rgba(16,185,129,0.4)' : '0 0 24px rgba(124,58,237,0.45)',
            }}
          >
            <AnimatePresence mode="wait">
              {isSaving ? (
                <motion.div key="saving" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Launching...
                </motion.div>
              ) : saved ? (
                <motion.div key="saved" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <Check size={16} /> Identity Launched!
                </motion.div>
              ) : (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <Rocket size={16} /> Launch Identity
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </Glass>

      {/* Background picker */}
      <BgPicker current={userData?.bg || 'void'} onChange={handleBgChange} />
    </motion.div>
  );
};

// ─── Games Page ───────────────────────────────────────────────────────────────
const GamesPage = () => {
  const [activeGame, setActiveGame] = useState(null);

  const games = [
    {
      id: 'indie-cross', title: 'Indie Cross', tag: 'RHYTHM', description: 'Cuphead, Sans & Bendy crash Friday Night Funkin. Arrow keys to play.',
      icon: <Gamepad2 size={32} />, accent: '#ef4444', glow: 'rgba(239,68,68,0.3)',
      content: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Indie Cross</title><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/><base href="https://cdn.jsdelivr.net/gh/waycrosspublicmedia/fnfmods/indie/"><script src="./indie.js"></script><style>html,body{margin:0;height:100%;overflow:hidden;background:#000}#openfl-content{width:100%;height:100%}</style></head><body><div id="openfl-content"></div><script>window.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});lime.embed("indie","openfl-content",0,0,{parameters:{}})</script></body></html>`,
    },
    {
      id: 'brotato', title: 'Brotato', tag: 'ROGUELITE', description: 'Survive wave after wave as a heavily-armed potato. Chaos guaranteed.',
      icon: <Sword size={32} />, accent: '#f59e0b', glow: 'rgba(245,158,11,0.3)',
      content: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Brotato</title><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/><base href="https://cdn.jsdelivr.net/gh/Stinkalistic/UGS@main/MISC/brotato/"><style>html,body{margin:0;height:100%;overflow:hidden;background:#000}canvas{width:100%;height:100%;display:block}</style></head><body><canvas id="canvas"></canvas><script src="./brotato.js"></script><script>new Engine({"args":[],"canvasResizePolicy":2,"executable":"brotato","experimentalVK":false,"fileSizes":{"brotato.pck":8910816,"brotato.wasm":20387437},"gdnativeLibs":[]}).startGame()</script></body></html>`,
    },
  ];

  const getUrl = (c) => `data:text/html;base64,${btoa(c)}`;

  if (activeGame) {
    const g = games.find(x => x.id === activeGame);
    return (
      <motion.div variants={pv} initial="initial" animate="animate" exit="exit" className="flex flex-col items-center gap-5">
        <div className="w-full rounded-2xl overflow-hidden border border-white/[0.07] aspect-video"
          style={{ boxShadow: `0 0 80px ${g.glow}, 0 0 0 1px rgba(255,255,255,0.06)` }}>
          <iframe src={getUrl(g.content)} className="w-full h-full border-none" title={g.title} allow="autoplay; keyboard-interactive" />
        </div>
        <motion.button whileHover={{ x: -2 }} onClick={() => setActiveGame(null)}
          className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors">
          <ChevronLeft size={13} /> Back to Vault
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div variants={pv} initial="initial" animate="animate" exit="exit">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Games Vault</h1>
        <p className="text-slate-500 text-sm mt-0.5">Select a mission and deploy</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl">
        {games.map(g => (
          <motion.div key={g.id} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }}
            onClick={() => setActiveGame(g.id)}
            className="relative rounded-2xl overflow-hidden cursor-pointer group"
            style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
            {/* Background glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: `radial-gradient(ellipse at 50% 0%, ${g.glow} 0%, transparent 70%)` }} />
            {/* Card bg */}
            <div className="absolute inset-0" style={{ background: 'rgba(10,12,28,0.7)', backdropFilter: 'blur(24px)' }} />
            {/* Content */}
            <div className="relative z-10 p-8 flex flex-col items-start gap-5">
              <div className="flex items-center justify-between w-full">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                  style={{ background: `${g.accent}18`, color: g.accent, boxShadow: `0 0 20px ${g.glow}` }}>
                  {g.icon}
                </div>
                <span className="text-[9px] font-extrabold tracking-widest px-2.5 py-1 rounded-full border"
                  style={{ color: g.accent, borderColor: `${g.accent}40`, background: `${g.accent}12` }}>
                  {g.tag}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white tracking-tight">{g.title}</h2>
                <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">{g.description}</p>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-white px-6 py-2.5 rounded-full transition-all duration-300 group-hover:scale-105"
                style={{ background: g.accent, boxShadow: `0 4px 20px ${g.glow}` }}>
                <Play size={13} fill="currentColor" /> Start Mission
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// ─── Manga Page ───────────────────────────────────────────────────────────────
const MangaPage = ({ userData, setUserData }) => {
  const [selectedManga, setSelectedManga] = useState(null);
  const favorites = userData?.favorites || [];

  const manga = [
    { id: 'jjk-0', title: 'Volume 0', subtitle: 'The Cursed Child',  url: 'https://online.anyflip.com/euzle/mdqy/index.html', accent: '#3b82f6', from: '#1e3a5f22', tag: 'PREQUEL' },
    { id: 'jjk-1', title: 'Volume 1', subtitle: 'Ryomen Sukuna',     url: 'https://online.anyflip.com/jekde/rgwz/index.html', accent: '#ef4444', from: '#5f1e1e22', tag: 'ARC 1' },
    { id: 'jjk-2', title: 'Volume 2', subtitle: 'The Fearsome Womb', url: 'https://www.scribd.com/embeds/690657182/content?start_page=1&view_mode=scroll&access_key=key-AGTQaB6GC7jnEkzLaFv9', accent: '#22c55e', from: '#1e4a2a22', tag: 'ARC 1' },
  ];

  const toggleFav = (e, id) => {
    e.stopPropagation();
    const newFavs = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    const u = { ...userData, favorites: newFavs }; saveUserData(u); setUserData(u);
  };

  if (selectedManga) return (
    <motion.div variants={pv} initial="initial" animate="animate" className="flex flex-col">
      <motion.button whileHover={{ x: -2 }} onClick={() => setSelectedManga(null)}
        className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors mb-4">
        <ChevronLeft size={13} /> Back to Vault
      </motion.button>
      <div className="w-full rounded-2xl overflow-hidden border border-white/[0.07]" style={{ height: '70vh', boxShadow: '0 0 0 1px rgba(255,255,255,0.06)' }}>
        <iframe src={selectedManga.url} className="w-full h-full border-none" title={selectedManga.title} />
      </div>
    </motion.div>
  );

  return (
    <motion.div variants={pv} initial="initial" animate="animate" exit="exit">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Manga Vault</h1>
        <p className="text-slate-500 text-sm mt-0.5">JJK Volumes 0–2 (favorites saved locally)</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl">
        {manga.map(m => (
          <motion.div key={m.id} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedManga(m)}
            className="relative rounded-2xl overflow-hidden cursor-pointer group h-80"
            style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
            {/* Bg glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: `radial-gradient(ellipse at top left, ${m.accent}30 0%, transparent 60%)` }} />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: `radial-gradient(ellipse at bottom right, ${m.accent}25 0%, transparent 65%)` }} />
            {/* Spine accent bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
              style={{ background: m.accent }} />
            {/* Content */}
            <div className="relative z-10 p-6 pl-7 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded-full border"
                  style={{ color: m.accent, borderColor: `${m.accent}50`, background: `${m.accent}15` }}>
                  {m.tag}
                </span>
                <button onClick={(e) => toggleFav(e, m.id)}
                  className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-90"
                  style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Heart size={13} className={favorites.includes(m.id) ? "text-pink-400 fill-pink-400" : "text-white/30"} />
                </button>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: m.accent }}>JUJUTSU KAISEN</p>
                <h3 className="text-lg font-extrabold text-white leading-tight">{m.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{m.subtitle}</p>
                <div className="flex items-center gap-1.5 mt-4 text-xs font-bold transition-colors duration-200"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.9)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.35)")}>
                  <Play size={10} fill="currentColor" /> Read Now
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// ─── User Avatar Bubble ───────────────────────────────────────────────────────
const AvatarBubble = ({ name = '?', size = 32, textSize = '11px' }) => {
  const color = nameColor(name);
  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0 font-bold text-white"
      style={{ width: size, height: size, fontSize: textSize, background: color, boxShadow: `0 0 8px ${color}60` }}
    >
      {name[0].toUpperCase()}
    </div>
  );
};

// ─── Chat Message ─────────────────────────────────────────────────────────────
const ChatMessage = ({ msg, isOwn, onDelete, readonly }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex items-start gap-3 group px-4 py-1 rounded-lg hover:bg-white/[0.03] transition-colors"
  >
    <AvatarBubble name={msg.author} size={32} />
    <div className="flex-1 min-w-0">
      <div className="flex items-baseline gap-2 mb-0.5">
        <span className="text-sm font-bold" style={{ color: nameColor(msg.author) }}>{msg.author}</span>
        {msg.isOwner && (
          <span className="text-[8px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded-sm"
            style={{ background: 'rgba(124,58,237,0.25)', color: '#c4b5fd' }}>Owner</span>
        )}
        <span className="text-[11px] text-slate-600">{msg.time}</span>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed break-words">{msg.text}</p>
    </div>
    {!readonly && isOwn && (
      <button onClick={() => onDelete(msg.id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-500/20 flex-shrink-0">
        <Trash2 size={13} className="text-red-400" />
      </button>
    )}
  </motion.div>
);

// ─── Chat Page ───────────────────────────────────────────────────────────────
const ChatPage = ({ user, isOwner }) => {
  const [channel, setChannel]         = useState('general');
  const [messages, setMessages]       = useState(loadChat());
  const [announcements, setAnnouncements] = useState(loadAnnouncements());
  const [input, setInput]             = useState('');
  const [friends, setFriends]         = useState(loadFriends());
  const [friendInput, setFriendInput] = useState('');
  const [friendTab, setFriendTab]     = useState('list');
  const [showFriends, setShowFriends] = useState(true);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, announcements, channel]);

  const handleSend = () => {
    if (!input.trim()) return;
    const myName = user?.name || 'Anonymous';
    const newMsg = {
      id: Date.now(),
      author: myName,
      text: input.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwner,
    };
    if (channel === 'announcements') {
      if (!isOwner) return;
      const updated = [...announcements, newMsg];
      setAnnouncements(updated);
      saveAnnouncements(updated);
    } else {
      const updated = [...messages, newMsg];
      setMessages(updated);
      saveChat(updated);
    }
    setInput('');
  };

  const deleteMsg = (id) => {
    if (channel === 'announcements') {
      const updated = announcements.filter(m => m.id !== id);
      setAnnouncements(updated);
      saveAnnouncements(updated);
    } else {
      const updated = messages.filter(m => m.id !== id);
      setMessages(updated);
      saveChat(updated);
    }
  };

  const addFriend = () => {
    const name = friendInput.trim();
    if (!name || friends.find(f => f.name.toLowerCase() === name.toLowerCase())) return;
    const updated = [...friends, { id: Date.now(), name }];
    setFriends(updated);
    saveFriends(updated);
    setFriendInput('');
  };

  const removeFriend = (id) => {
    const updated = friends.filter(f => f.id !== id);
    setFriends(updated);
    saveFriends(updated);
  };

  const channels = [
    { id: 'announcements', label: 'announcements', icon: Megaphone, readonly: !isOwner },
    { id: 'general',       label: 'general',       icon: Hash,      readonly: false },
  ];

  const currentChannel = channels.find(c => c.id === channel);
  const displayMessages = channel === 'announcements' ? announcements : messages;
  const myName = user?.name || 'Anonymous';

  return (
    <motion.div variants={pv} initial="initial" animate="animate" exit="exit"
      className="h-[calc(100vh-7rem)] flex rounded-2xl overflow-hidden border border-white/[0.07]"
      style={{ background: 'rgba(6,8,20,0.7)', backdropFilter: 'blur(24px)' }}
    >
      {/* ── LEFT SIDEBAR ─────────────────────────────────── */}
      <div className="w-56 flex-shrink-0 flex flex-col border-r border-white/[0.07]"
        style={{ background: 'rgba(4,5,15,0.6)' }}>

        {/* Server header */}
        <div className="h-12 flex items-center px-4 border-b border-white/[0.07] gap-2"
          style={{ background: 'rgba(4,5,15,0.8)' }}>
          <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#db2777)' }}>
            <Rocket size={11} className="text-white" />
          </div>
          <span className="text-xs font-extrabold text-white tracking-wide truncate">Galaxy Games</span>
          <ChevronDown size={13} className="text-slate-500 ml-auto flex-shrink-0" />
        </div>

        {/* Channel list */}
        <div className="flex-1 overflow-y-auto py-3 px-2">
          <div className="flex items-center gap-1 px-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Text Channels</span>
          </div>
          {channels.map(ch => (
            <button key={ch.id} onClick={() => setChannel(ch.id)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-all mb-0.5 group ${
                channel === ch.id ? 'bg-white/[0.1] text-white' : 'text-slate-500 hover:bg-white/[0.05] hover:text-slate-300'
              }`}>
              <ch.icon size={14} className="flex-shrink-0" />
              <span className="text-sm font-medium truncate">{ch.label}</span>
              {ch.readonly && <Lock size={10} className="ml-auto text-slate-600 group-hover:text-slate-500" />}
            </button>
          ))}
        </div>

        {/* User status bar */}
        <div className="h-14 flex items-center gap-2 px-3 border-t border-white/[0.07]"
          style={{ background: 'rgba(2,3,10,0.8)' }}>
          <div className="relative">
            <AvatarBubble name={myName} size={32} textSize="11px" />
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-[#02030a]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{myName}</p>
            <p className="text-[10px] text-green-400">Online</p>
          </div>
        </div>
      </div>

      {/* ── MAIN CHAT AREA ───────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Channel header */}
        <div className="h-12 flex items-center gap-2.5 px-5 border-b border-white/[0.07] flex-shrink-0"
          style={{ background: 'rgba(6,8,20,0.8)' }}>
          <currentChannel.icon size={17} className="text-slate-500 flex-shrink-0" />
          <span className="text-sm font-bold text-white">{currentChannel.label}</span>
          {currentChannel.readonly && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full ml-1"
              style={{ background: 'rgba(124,58,237,0.2)', color: '#c4b5fd' }}>read-only</span>
          )}
          <div className="ml-auto flex items-center gap-3">
            <button onClick={() => setShowFriends(p => !p)}
              className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${showFriends ? 'text-purple-400' : 'text-slate-500 hover:text-slate-300'}`}>
              <Users size={15} />
              <span className="hidden sm:inline">Friends</span>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto py-4 space-y-0.5">
          {displayMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-600">
              <Hash size={36} className="opacity-30" />
              <p className="text-sm">No messages yet. Be the first to say something!</p>
            </div>
          ) : (
            displayMessages.map(msg => (
              <ChatMessage
                key={msg.id}
                msg={msg}
                isOwn={msg.author === myName}
                onDelete={deleteMsg}
                readonly={currentChannel.readonly}
              />
            ))
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <div className="p-4 flex-shrink-0">
          {currentChannel.readonly ? (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Lock size={14} className="text-slate-600" />
              <span className="text-sm text-slate-600">Announcements are read-only</span>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {isOwner && channel === 'announcements' && (
                <Megaphone size={14} className="text-purple-400 flex-shrink-0" />
              )}
              <input
                type="text" value={input}
                placeholder={isOwner && channel === 'announcements' ? 'Post an announcement...' : `Message #${currentChannel.label}...`}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 outline-none"
              />
              <motion.button
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={handleSend} disabled={!input.trim()}
                className="disabled:opacity-30 transition-opacity"
                style={{ color: input.trim() ? '#a78bfa' : undefined }}
              >
                <Send size={17} />
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* ── FRIENDS PANEL ────────────────────────────────── */}
      <AnimatePresence>
        {showFriends && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1, transition: { duration: 0.25 } }}
            exit={{ width: 0, opacity: 0, transition: { duration: 0.2 } }}
            className="flex-shrink-0 flex flex-col border-l border-white/[0.07] overflow-hidden"
            style={{ background: 'rgba(4,5,15,0.6)' }}
          >
            {/* Friends header */}
            <div className="h-12 flex items-center px-4 gap-2 border-b border-white/[0.07] flex-shrink-0"
              style={{ background: 'rgba(4,5,15,0.8)' }}>
              <Users size={14} className="text-purple-400" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-slate-300">Friends</span>
              <span className="ml-auto text-[10px] text-slate-600 font-bold">{friends.length}</span>
            </div>

            {/* Tab toggle */}
            <div className="flex p-2 gap-1 border-b border-white/[0.05]">
              {[['list','List'], ['add','Add']].map(([id, label]) => (
                <button key={id} onClick={() => setFriendTab(id)}
                  className={`flex-1 py-1 text-[10px] font-extrabold uppercase tracking-wider rounded-lg transition-all ${
                    friendTab === id ? 'bg-purple-600/40 text-purple-300' : 'text-slate-500 hover:text-slate-400'
                  }`}>
                  {label}
                </button>
              ))}
            </div>

            {friendTab === 'add' ? (
              <div className="p-3 space-y-2">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Add by alias</p>
                <input
                  type="text" value={friendInput}
                  placeholder="Enter alias..."
                  onChange={e => setFriendInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addFriend()}
                  className="w-full rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 outline-none"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={addFriend} disabled={!friendInput.trim()}
                  className="w-full py-2 rounded-lg text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#db2777)' }}>
                  <UserPlus size={13} /> Send Request
                </motion.button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
                {friends.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-600">
                    <Users size={24} className="opacity-30" />
                    <p className="text-[11px] text-center">No friends yet.<br/>Switch to Add tab!</p>
                  </div>
                ) : (
                  <>
                    <p className="text-[9px] font-extrabold uppercase tracking-widest text-slate-600 px-2 mb-2">
                      All — {friends.length}
                    </p>
                    {friends.map(f => (
                      <div key={f.id}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-lg group hover:bg-white/[0.04] transition-colors">
                        <div className="relative">
                          <AvatarBubble name={f.name} size={28} textSize="10px" />
                          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-slate-600 border-2"
                            style={{ borderColor: '#04050f' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-300 truncate">{f.name}</p>
                          <p className="text-[10px] text-slate-600">Offline</p>
                        </div>
                        <button onClick={() => removeFriend(f.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-500/20">
                          <X size={11} className="text-red-400" />
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Memes Page ───────────────────────────────────────────────────────────────
const MemesPage = () => (
  <motion.div variants={pv} initial="initial" animate="animate" className="flex flex-col items-center justify-center py-28 gap-5">
    <Glass className="w-20 h-20 flex items-center justify-center">
      <Smile size={32} className="text-slate-600" />
    </Glass>
    <div className="text-center">
      <h2 className="text-xl font-extrabold text-white">Memes Deck</h2>
      <p className="text-slate-500 text-sm mt-1">Something very funny is loading</p>
    </div>
    <div className="flex gap-2 mt-1">
      {[0, 1, 2].map((i) => (
        <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-purple-500"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity, ease: 'easeInOut' }} />
      ))}
    </div>
  </motion.div>
);

// ─── Landing Page ────────────────────────────────────────────────────────────
const LandingPage = ({ onEnter, onOwnerVerify, alreadyOwner }) => {
  const [codeInput, setCodeInput]     = useState('');
  const [codeState, setCodeState]     = useState(alreadyOwner ? 'verified' : 'idle'); // idle | verified | wrong
  const [showCode, setShowCode]       = useState(false);

  const floatVariants = {
    animate: { y: [0, -14, 0], transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' } },
  };

  const tryCode = () => {
    if (codeInput.trim() === OWNER_CODE) {
      setCodeState('verified');
      saveOwner(true);
      onOwnerVerify(true);
    } else {
      setCodeState('wrong');
      setTimeout(() => setCodeState('idle'), 2000);
    }
    setCodeInput('');
  };

  return (
    <motion.div
      key="landing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.8 } }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.4 } }}
      className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-6"
    >
      {/* Floating rocket icon */}
      <motion.div variants={floatVariants} animate="animate" className="mb-8">
        <div className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#db2777)', boxShadow: '0 0 60px rgba(124,58,237,0.55), 0 0 120px rgba(219,39,119,0.2)' }}>
          <Rocket size={44} className="text-white" />
        </div>
      </motion.div>

      {/* Headline */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.7, ease: [0.22,1,0.36,1] } }}>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-4"
          style={{ background: 'linear-gradient(135deg,#e2d9f3 0%,#c4b5fd 30%,#f9a8d4 70%,#fff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Welcome to<br />the Galaxy
        </h1>
        <p className="text-lg md:text-xl text-slate-400 font-medium max-w-md mx-auto leading-relaxed">
          Start your adventure today
        </p>
      </motion.div>

      {/* Divider line */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1, transition: { delay: 0.5, duration: 0.6 } }}
        className="w-16 h-px my-8 rounded-full"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(167,139,250,0.6), transparent)' }}
      />

      {/* Author credit */}
      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.6, duration: 0.6 } }}
        className="text-xs font-bold uppercase tracking-widest text-slate-600 mb-10"
      >
        by <span className="text-purple-400/80">godzilagamerz58</span>
      </motion.p>

      {/* CTA button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.75, duration: 0.6, ease: [0.22,1,0.36,1] } }}
        className="flex flex-col items-center gap-6"
      >
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(124,58,237,0.6), 0 0 80px rgba(219,39,119,0.25)' }}
          whileTap={{ scale: 0.97 }}
          onClick={onEnter}
          className="flex items-center gap-3 px-10 py-4 rounded-full text-base font-extrabold text-white tracking-wide"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#db2777)', boxShadow: '0 0 30px rgba(124,58,237,0.45), 0 0 60px rgba(219,39,119,0.15)' }}
        >
          <Rocket size={20} /> Enter the Galaxy
        </motion.button>

        {/* Owner code section */}
        <div className="flex flex-col items-center gap-2">
          {codeState === 'verified' ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full"
              style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)' }}>
              <Check size={13} className="text-purple-400" />
              <span className="text-xs font-bold text-purple-300">Owner verified — welcome back, godzilagamerz58</span>
            </motion.div>
          ) : (
            <>
              <button onClick={() => setShowCode(p => !p)}
                className="text-[11px] font-bold uppercase tracking-widest text-slate-700 hover:text-slate-500 transition-colors flex items-center gap-1.5">
                <Lock size={10} /> Owner Access
              </button>
              <AnimatePresence>
                {showCode && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="password"
                        value={codeInput}
                        placeholder="Enter code..."
                        onChange={e => setCodeInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && tryCode()}
                        className="rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 outline-none w-36 text-center tracking-widest"
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: codeState === 'wrong' ? '1px solid rgba(239,68,68,0.6)' : '1px solid rgba(255,255,255,0.1)',
                        }}
                      />
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={tryCode}
                        className="px-3 py-2 rounded-lg text-xs font-bold text-white"
                        style={{ background: 'rgba(124,58,237,0.4)', border: '1px solid rgba(124,58,237,0.5)' }}>
                        {codeState === 'wrong' ? '✗ Wrong' : 'Verify'}
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </motion.div>

      {/* Floating stars decoration */}
      {[...Array(6)].map((_, i) => (
        <motion.div key={i}
          className="absolute rounded-full bg-white/20"
          style={{
            width: 3 + (i % 3), height: 3 + (i % 3),
            left: `${10 + i * 14}%`, top: `${20 + (i % 3) * 20}%`,
          }}
          animate={{ opacity: [0.2, 0.9, 0.2], y: [0, -8, 0] }}
          transition={{ duration: 2.5 + i * 0.4, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </motion.div>
  );
};

// ─── App Root ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]         = useState('landing');
  const [userData, setUserData] = useState(null);
  const [isOwner, setIsOwner]   = useState(loadOwner);

  useEffect(() => { setUserData(loadUserData()); }, []);

  const theme = userData?.bg || 'void';
  const isLanding = page === 'landing';

  return (
    <div className="min-h-screen text-slate-200 font-sans" style={{ background: BG_THEMES[theme]?.base || '#020412' }}>
      <StarField theme={theme} />
      {!isLanding && <Navbar currentPage={page} setPage={setPage} user={userData} />}
      <AnimatePresence mode="wait">
        {isLanding ? (
          <LandingPage
            key="landing"
            onEnter={() => setPage('home')}
            onOwnerVerify={setIsOwner}
            alreadyOwner={isOwner}
          />
        ) : (
          <motion.main
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.4 } }}
            className="relative z-10 pt-24 pb-20 px-4 max-w-6xl mx-auto"
          >
            <AnimatePresence mode="wait">
              {page === 'home'  && <HomePage  key="home"  userData={userData} setUserData={setUserData} />}
              {page === 'games' && <GamesPage key="games" />}
              {page === 'manga' && <MangaPage key="manga" userData={userData} setUserData={setUserData} />}
              {page === 'chat'  && <ChatPage  key="chat"  user={userData} isOwner={isOwner} />}
              {page === 'memes' && <MemesPage key="memes" />}
            </AnimatePresence>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
