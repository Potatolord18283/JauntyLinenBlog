import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket,
  Gamepad2,
  BookOpen,
  User,
  Smile,
  Upload,
  Image as ImageIcon,
  ChevronLeft,
  Loader2,
  Heart,
  Play,
  Star,
  Sword,
  Zap,
} from 'lucide-react';

const STORAGE_KEY = 'galaxy-games-profile';
const loadUserData = () => {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : { favorites: [] }; }
  catch { return { favorites: [] }; }
};
const saveUserData = (data) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {} };

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -10, transition: { duration: 0.25 } },
};

const Stars = () => {
  const stars = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 1.5 + 0.5,
    delay: Math.random() * 4,
    dur: Math.random() * 3 + 2,
  }));
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {stars.map(s => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{ opacity: [0.1, 0.8, 0.1] }}
          transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <div className="absolute top-[-200px] left-[-100px] w-[500px] h-[500px] rounded-full bg-purple-700/10 blur-[120px]" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[400px] h-[400px] rounded-full bg-pink-700/8 blur-[100px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-900/10 blur-[140px]" />
    </div>
  );
};

const GlowCard = ({ children, className = '', glowColor = 'purple' }) => {
  const glowMap = {
    purple: 'hover:shadow-purple-500/20',
    red:    'hover:shadow-red-500/20',
    amber:  'hover:shadow-amber-500/20',
    blue:   'hover:shadow-blue-500/20',
    green:  'hover:shadow-green-500/20',
  };
  return (
    <div className={`relative rounded-2xl bg-slate-900/60 border border-white/[0.07] backdrop-blur-md shadow-xl transition-shadow duration-300 ${glowMap[glowColor]} hover:shadow-2xl ${className}`}>
      {children}
    </div>
  );
};

const Navbar = ({ currentPage, setPage, user }) => {
  const navItems = [
    { id: 'home',  label: 'Account', icon: User },
    { id: 'games', label: 'Games',   icon: Gamepad2 },
    { id: 'manga', label: 'Manga',   icon: BookOpen },
    { id: 'memes', label: 'Memes',   icon: Smile },
  ];
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06]" style={{ background: 'rgba(2,4,18,0.82)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <motion.button
          className="flex items-center gap-2.5 cursor-pointer"
          onClick={() => setPage('home')}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Rocket size={16} className="text-white" />
          </div>
          <span className="text-base font-extrabold tracking-wide bg-gradient-to-r from-purple-300 via-violet-300 to-pink-400 bg-clip-text text-transparent">
            GALAXY GAMES
          </span>
        </motion.button>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                currentPage === item.id
                  ? 'text-white bg-white/[0.08]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <item.icon size={15} />
              {item.label}
              {currentPage === item.id && (
                <motion.div layoutId="nav-pill" className="absolute inset-0 rounded-xl ring-1 ring-purple-500/50" style={{ zIndex: -1 }} />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {user?.name && (
            <motion.div
              initial={{ opacity: 0, x: 16, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2.5 bg-white/[0.06] border border-white/[0.08] px-3 py-1.5 rounded-full"
            >
              <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-800 border border-purple-400/60 flex items-center justify-center flex-shrink-0">
                {user.avatar
                  ? <img src={user.avatar} className="w-full h-full object-cover" alt="Profile" />
                  : <User size={11} className="text-slate-400" />}
              </div>
              <span className="text-xs text-slate-200 font-medium pr-0.5">{user.name}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

const HomePage = ({ userData, setUserData }) => {
  const [tempName, setTempName] = useState(userData?.name || '');
  const [previewUrl, setPreviewUrl] = useState(userData?.avatar || null);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (userData) { setTempName(userData.name || ''); setPreviewUrl(userData.avatar || null); }
  }, [userData]);

  const handleSave = async () => {
    if (!tempName.trim()) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 400));
    const updated = { ...userData, name: tempName, avatar: previewUrl, updatedAt: Date.now() };
    saveUserData(updated);
    setUserData(updated);
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="max-w-lg mx-auto pt-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Galaxy Profile</h1>
        <p className="text-slate-500 mt-1 text-sm">Your identity across the universe</p>
      </div>

      <GlowCard glowColor="purple" className="p-8">
        <div className="flex flex-col items-center gap-7">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 blur-md opacity-40 scale-110" />
            <div className="relative w-28 h-28 rounded-full overflow-hidden bg-slate-800 ring-2 ring-purple-500/40 flex items-center justify-center">
              {previewUrl
                ? <img src={previewUrl} className="w-full h-full object-cover" alt="Preview" />
                : <ImageIcon size={40} className="text-slate-600" />}
            </div>
            <label className="absolute -bottom-1 -right-1 w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full cursor-pointer flex items-center justify-center shadow-lg shadow-purple-500/40 hover:scale-110 transition-transform">
              <Upload size={16} className="text-white" />
              <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                if (!e.target.files[0]) return;
                const reader = new FileReader();
                reader.onloadend = () => setPreviewUrl(reader.result);
                reader.readAsDataURL(e.target.files[0]);
              }} />
            </label>
          </div>

          <div className="w-full space-y-3">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Astronaut Alias</label>
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="Enter your alias..."
              className="w-full bg-slate-800/80 border border-white/[0.08] rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-purple-500/60 focus:border-purple-500/50 outline-none transition-all text-sm"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            disabled={isSaving || !tempName.trim()}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: saved ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'linear-gradient(135deg,#7c3aed,#db2777)', boxShadow: saved ? '0 0 20px rgba(34,197,94,0.35)' : '0 0 24px rgba(124,58,237,0.4)' }}
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : saved ? <Star size={18} fill="currentColor" /> : <Rocket size={18} />}
            {isSaving ? 'Launching...' : saved ? 'Identity Launched!' : 'Launch Identity'}
          </motion.button>
        </div>
      </GlowCard>
    </motion.div>
  );
};

const GamesPage = () => {
  const [activeGame, setActiveGame] = useState(null);

  const games = [
    {
      id: 'indie-cross',
      title: 'Indie Cross',
      description: 'Cuphead, Sans & Bendy crash FNF. Arrow keys to play.',
      icon: <Gamepad2 size={36} />,
      accent: '#ef4444',
      glow: 'rgba(239,68,68,0.25)',
      tag: 'RHYTHM',
      content: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Indie Cross</title><meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" /><base href="https://cdn.jsdelivr.net/gh/waycrosspublicmedia/fnfmods/indie/"><script type="text/javascript" src="./indie.js"></script><style>html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#000}#openfl-content{width:100%;height:100%}</style></head><body><div id="openfl-content"></div><script>window.addEventListener("touchmove",function(e){e.preventDefault()},{capture:false,passive:false});lime.embed("indie","openfl-content",0,0,{parameters:{}})</script></body></html>`,
    },
    {
      id: 'brotato',
      title: 'Brotato',
      description: 'Survive waves as a gun-toting potato. Roguelite chaos.',
      icon: <Sword size={36} />,
      accent: '#f59e0b',
      glow: 'rgba(245,158,11,0.25)',
      tag: 'ROGUELITE',
      content: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Brotato</title><meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" /><base href="https://cdn.jsdelivr.net/gh/Stinkalistic/UGS@main/MISC/brotato/"><style>html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#000}canvas{width:100%;height:100%;display:block}</style></head><body><canvas id="canvas"></canvas><script src="./brotato.js"></script><script>const engine=new Engine({"args":[],"canvasResizePolicy":2,"executable":"brotato","experimentalVK":false,"fileSizes":{"brotato.pck":8910816,"brotato.wasm":20387437},"gdnativeLibs":[]});engine.startGame()</script></body></html>`,
    },
  ];

  const getGameUrl = (content) => `data:text/html;base64,${btoa(content)}`;

  if (activeGame) {
    const game = games.find(g => g.id === activeGame);
    return (
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col items-center gap-4">
        <div className="w-full rounded-2xl overflow-hidden border border-white/[0.07] shadow-2xl aspect-video" style={{ boxShadow: `0 0 60px ${game.glow}` }}>
          <iframe src={getGameUrl(game.content)} className="w-full h-full border-none" title={game.title} allow="autoplay; keyboard-interactive" />
        </div>
        <button
          onClick={() => setActiveGame(null)}
          className="flex items-center gap-1.5 text-slate-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors mt-2"
        >
          <ChevronLeft size={14} /> Back to Games Vault
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Games Vault</h1>
        <p className="text-slate-500 mt-1 text-sm">Pick your mission and launch</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {games.map(game => (
          <motion.div
            key={game.id}
            whileHover={{ y: -4, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="relative rounded-2xl border border-white/[0.07] bg-slate-900/60 backdrop-blur-md overflow-hidden cursor-pointer group"
            style={{ boxShadow: `0 4px 40px rgba(0,0,0,0.4)` }}
            onClick={() => setActiveGame(game.id)}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: `radial-gradient(ellipse at center, ${game.glow} 0%, transparent 70%)` }} />
            <div className="p-7 flex flex-col items-center text-center gap-5 relative z-10">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: `${game.accent}22`, color: game.accent, boxShadow: `0 0 24px ${game.glow}` }}>
                {game.icon}
              </div>
              <div>
                <div className="text-[10px] font-extrabold tracking-widest mb-2" style={{ color: game.accent }}>{game.tag}</div>
                <h2 className="text-2xl font-extrabold text-white tracking-tight">{game.title}</h2>
                <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">{game.description}</p>
              </div>
              <div
                className="flex items-center gap-2 px-8 py-2.5 rounded-full font-bold text-sm text-white transition-all mt-1"
                style={{ background: game.accent, boxShadow: `0 0 20px ${game.glow}` }}
              >
                <Play size={16} fill="currentColor" /> START MISSION
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const MangaPage = ({ userData, setUserData }) => {
  const [selectedManga, setSelectedManga] = useState(null);
  const favorites = userData?.favorites || [];

  const mangaData = [
    { id: 'jjk-0', title: 'JJK Volume 0', subtitle: 'The Cursed Child', url: 'https://online.anyflip.com/euzle/mdqy/index.html', from: '#1e3a5f', to: '#0c1a2e', accent: '#3b82f6' },
    { id: 'jjk-1', title: 'JJK Volume 1', subtitle: 'Ryomen Sukuna', url: 'https://online.anyflip.com/jekde/rgwz/index.html', from: '#5f1e1e', to: '#2e0c0c', accent: '#ef4444' },
    { id: 'jjk-2', title: 'JJK Volume 2', subtitle: 'The Fearsome Womb', url: 'https://www.scribd.com/embeds/690657182/content?start_page=1&view_mode=scroll&access_key=key-AGTQaB6GC7jnEkzLaFv9', from: '#1e4a2a', to: '#0c2e14', accent: '#22c55e' },
  ];

  const toggleFavorite = (e, id) => {
    e.stopPropagation();
    const newFavs = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    const updated = { ...userData, favorites: newFavs };
    saveUserData(updated);
    setUserData(updated);
  };

  if (selectedManga) return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="flex flex-col">
      <button onClick={() => setSelectedManga(null)} className="mb-5 flex items-center gap-1.5 text-purple-400 hover:text-white transition-colors w-fit text-sm font-semibold">
        <ChevronLeft size={16} /> Back to Library
      </button>
      <div className="rounded-2xl overflow-hidden border border-white/[0.07] shadow-2xl mb-12" style={{ minHeight: '80vh' }}>
        <iframe src={selectedManga.url} className="w-full border-none" style={{ height: '120vh' }} title={selectedManga.title} />
      </div>
    </motion.div>
  );

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Manga Vault</h1>
        <p className="text-slate-500 mt-1 text-sm">Your JJK collection</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mangaData.map(m => (
          <motion.div
            key={m.id}
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedManga(m)}
            className="relative rounded-2xl overflow-hidden cursor-pointer group border border-white/[0.06]"
            style={{ background: `linear-gradient(145deg, ${m.from}, ${m.to})`, minHeight: 180 }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none" style={{ background: `radial-gradient(ellipse at top left, ${m.accent}30, transparent 65%)` }} />
            <div className="relative z-10 p-6 h-full flex flex-col justify-between" style={{ minHeight: 180 }}>
              <div className="flex items-start justify-between">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${m.accent}25`, color: m.accent }}>
                  <BookOpen size={16} />
                </div>
                <button
                  onClick={(e) => toggleFavorite(e, m.id)}
                  className="w-8 h-8 rounded-full bg-black/30 flex items-center justify-center transition-transform hover:scale-110"
                >
                  <Heart size={15} className={favorites.includes(m.id) ? 'text-pink-400 fill-pink-400' : 'text-white/40'} />
                </button>
              </div>
              <div className="mt-6">
                <p className="text-xs font-bold tracking-widest mb-1" style={{ color: m.accent }}>JUJUTSU KAISEN</p>
                <h3 className="text-lg font-extrabold text-white leading-tight">{m.title}</h3>
                <p className="text-xs text-white/40 mt-0.5">{m.subtitle}</p>
                <div className="flex items-center gap-1.5 mt-4 text-xs font-bold text-white/60 group-hover:text-white transition-colors">
                  <Play size={11} fill="currentColor" /> Read Now
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const MemesPage = () => (
  <motion.div variants={pageVariants} initial="initial" animate="animate" className="flex flex-col items-center justify-center py-24 gap-6">
    <div className="w-20 h-20 rounded-2xl bg-slate-800/80 border border-white/[0.07] flex items-center justify-center">
      <Smile size={36} className="text-slate-600" />
    </div>
    <div className="text-center">
      <h2 className="text-2xl font-extrabold text-white">Memes Deck</h2>
      <p className="text-slate-500 mt-1 text-sm">Something funny is loading...</p>
    </div>
    <div className="flex gap-1.5">
      {[0, 1, 2].map(i => (
        <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-purple-500"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }} />
      ))}
    </div>
  </motion.div>
);

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [userData, setUserData] = useState(null);

  useEffect(() => { setUserData(loadUserData()); }, []);

  return (
    <div className="min-h-screen text-slate-200 font-sans" style={{ background: '#020412' }}>
      <Stars />
      <Navbar currentPage={currentPage} setPage={setCurrentPage} user={userData} />
      <main className="relative z-10 pt-24 pb-16 px-4 max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {currentPage === 'home'  && <HomePage key="home"  userData={userData} setUserData={setUserData} />}
          {currentPage === 'games' && <GamesPage key="games" />}
          {currentPage === 'manga' && <MangaPage key="manga" userData={userData} setUserData={setUserData} />}
          {currentPage === 'memes' && <MemesPage key="memes" />}
        </AnimatePresence>
      </main>
    </div>
  );
}
