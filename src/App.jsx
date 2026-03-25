import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, getDoc, updateDoc } from 'firebase/firestore';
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
  Star
} from 'lucide-react';

/**
 * GALAXY GAMES - FULL RESTORED VERSION
 * Includes: 
 * - Account Profile Management (Avatar/Name)
 * - Indie Cross Game (via embedded logic)
 * - Manga Vault (Prequel, Vol 1, Vol 2)
 */

// --- Firebase Configuration ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'galaxy-games-v1';

// --- Animation Variants ---
const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.3 } }
};

// --- Components ---

const Navbar = ({ currentPage, setPage, user }) => {
  const navItems = [
    { id: 'home', label: 'Account', icon: User },
    { id: 'games', label: 'Games', icon: Gamepad2 },
    { id: 'manga', label: 'Manga', icon: BookOpen },
    { id: 'memes', label: 'Memes', icon: Smile },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-purple-500/30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <motion.div 
          className="flex items-center gap-2 group cursor-pointer" 
          onClick={() => setPage('home')}
          whileHover={{ scale: 1.05 }}
        >
          <Rocket className="text-purple-400" />
          <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            GALAXY GAMES
          </span>
        </motion.div>
        
        <div className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`relative flex items-center gap-2 transition-colors py-1 ${
                currentPage === item.id ? 'text-purple-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              <span className="font-medium">{item.label}</span>
              {currentPage === item.id && (
                <motion.div layoutId="nav-underline" className="absolute -bottom-1 left-0 right-0 h-0.5 bg-purple-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {user?.name && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 bg-purple-900/30 px-3 py-1 rounded-full border border-purple-500/50"
            >
              <span className="text-xs text-purple-200 font-medium">{user.name}</span>
              <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-800 border border-purple-400 flex items-center justify-center">
                {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="Profile" /> : <User size={12} />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

// --- Pages ---

const HomePage = ({ userData, authUser }) => {
  const [tempName, setTempName] = useState(userData?.name || '');
  const [previewUrl, setPreviewUrl] = useState(userData?.avatar || null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (userData) {
      setTempName(userData.name || '');
      setPreviewUrl(userData.avatar || null);
    }
  }, [userData]);

  const handleSave = async () => {
    if (!authUser || !tempName.trim()) return;
    setIsSaving(true);
    try {
      const userDoc = doc(db, 'artifacts', appId, 'users', authUser.uid, 'profile', 'data');
      await setDoc(userDoc, { ...userData, name: tempName, avatar: previewUrl, updatedAt: Date.now() }, { merge: true });
    } finally { setIsSaving(false); }
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="max-w-2xl mx-auto pt-10">
      <div className="bg-slate-900/50 border border-purple-500/20 rounded-3xl p-8 backdrop-blur-sm text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Galaxy Profile</h1>
        <p className="text-slate-400 mb-8 text-sm">Update your identity across the universe.</p>
        <div className="flex flex-col items-center gap-6">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full border-4 border-purple-500/30 overflow-hidden bg-slate-800 flex items-center justify-center">
              {previewUrl ? <img src={previewUrl} className="w-full h-full object-cover" alt="Preview" /> : <ImageIcon size={48} className="text-slate-600" />}
            </div>
            <label className="absolute bottom-0 right-0 p-2 bg-purple-600 rounded-full cursor-pointer hover:bg-purple-500 shadow-lg">
              <Upload size={20} className="text-white" />
              <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                const reader = new FileReader();
                reader.onloadend = () => setPreviewUrl(reader.result);
                reader.readAsDataURL(e.target.files[0]);
              }} />
            </label>
          </div>
          <div className="w-full max-w-sm">
            <input type="text" value={tempName} onChange={(e) => setTempName(e.target.value)} placeholder="Astronaut Alias" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none" />
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave} disabled={isSaving} className="w-full max-w-sm py-4 bg-purple-600 rounded-xl font-bold text-white flex items-center justify-center gap-2">
            {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Rocket size={20} />} Launch Identity
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

const GamesPage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const getGameContent = () => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Indie Cross</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <base href="https://cdn.jsdelivr.net/gh/waycrosspublicmedia/fnfmods/indie/">
  <script type="text/javascript" src="./indie.js"></script>
  <style>
    html, body { margin: 0; padding: 0; height: 100%; overflow: hidden; background-color: #000; }
    #openfl-content { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="openfl-content"></div>
  <script type="text/javascript">
    window.addEventListener("touchmove", function (event) { event.preventDefault(); }, { capture: false, passive: false });
    lime.embed("indie", "openfl-content", 0, 0, { parameters: {} });
  </script>
</body>
</html>`;
    return `data:text/html;base64,${btoa(htmlContent)}`;
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col items-center">
      <div className="w-full max-w-4xl bg-slate-900 rounded-3xl border-4 border-purple-500/30 overflow-hidden shadow-2xl relative aspect-video">
        {!isPlaying ? (
          <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-8 text-center z-10">
            <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center mb-6 border border-red-500">
              <Gamepad2 size={40} className="text-red-500" />
            </div>
            <h2 className="text-4xl font-black text-white mb-2 italic tracking-tighter uppercase">Indie Cross</h2>
            <p className="text-slate-400 mb-8 max-w-md text-sm">Featuring Cuphead, Sans, and Bendy. Use Arrow Keys to play.</p>
            <button onClick={() => setIsPlaying(true)} className="bg-red-600 hover:bg-red-500 text-white px-12 py-4 rounded-full font-bold text-xl flex items-center gap-3 transition-transform hover:scale-105">
              <Play fill="currentColor" /> INSERT COIN
            </button>
          </div>
        ) : (
          <iframe src={getGameContent()} className="w-full h-full border-none" title="FNF Indie Cross" allow="autoplay; keyboard-interactive" />
        )}
      </div>
      {isPlaying && <button onClick={() => setIsPlaying(false)} className="mt-4 text-slate-500 text-xs hover:text-white uppercase tracking-widest font-bold">Close Game</button>}
    </motion.div>
  );
};

const MangaPage = ({ userData, authUser }) => {
  const [selectedManga, setSelectedManga] = useState(null);
  const favorites = userData?.favorites || [];
  const mangaData = [
    { id: 'jjk-0', title: 'JJK Volume 0', url: 'https://online.anyflip.com/euzle/mdqy/index.html', color: 'from-blue-900 to-slate-950' },
    { id: 'jjk-1', title: 'JJK Volume 1', url: 'https://online.anyflip.com/jekde/rgwz/index.html', color: 'from-red-900 to-slate-950' },
    { id: 'jjk-2', title: 'JJK Volume 2', url: 'https://www.scribd.com/embeds/690657182/content?start_page=1&view_mode=scroll&access_key=key-AGTQaB6GC7jnEkzLaFv9', color: 'from-green-900 to-slate-950' }
  ];

  const toggleFavorite = async (e, id) => {
    e.stopPropagation();
    const newFavs = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    const userDoc = doc(db, 'artifacts', appId, 'users', authUser.uid, 'profile', 'data');
    const docSnap = await getDoc(userDoc);
    if (!docSnap.exists()) await setDoc(userDoc, { favorites: newFavs });
    else await updateDoc(userDoc, { favorites: newFavs });
  };

  if (selectedManga) return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="flex flex-col">
      <button onClick={() => setSelectedManga(null)} className="mb-4 flex items-center gap-2 text-purple-400 hover:text-white transition-colors w-fit"><ChevronLeft /> Library</button>
      <iframe src={selectedManga.url} className="w-full h-[120vh] rounded-2xl border border-purple-500/30 shadow-2xl mb-12" />
    </motion.div>
  );

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {mangaData.map(m => (
        <motion.div key={m.id} whileHover={{ y: -5 }} onClick={() => setSelectedManga(m)} className={`p-8 rounded-3xl bg-gradient-to-br ${m.color} cursor-pointer border border-slate-800 relative`}>
          <button onClick={(e) => toggleFavorite(e, m.id)} className="absolute top-4 right-4 p-2 rounded-full bg-black/20">
            <Heart size={20} className={favorites.includes(m.id) ? "text-pink-500 fill-pink-500" : "text-white/50"} />
          </button>
          <h3 className="text-xl font-bold text-white mb-2">{m.title}</h3>
          <div className="text-purple-400 text-xs font-bold flex items-center gap-2">Read Now <Rocket size={14} /></div>
        </motion.div>
      ))}
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
        else await signInAnonymously(auth);
      } catch (err) { console.error(err); }
    };
    initAuth();
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;
    const userDoc = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data');
    return onSnapshot(userDoc, snap => setUserData(snap.exists() ? snap.data() : { favorites: [] }));
  }, [user]);

  return (
    <div className="min-h-screen text-slate-200 bg-slate-950 font-sans">
      <Navbar currentPage={currentPage} setPage={setCurrentPage} user={userData} />
      <main className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && <HomePage key="home" userData={userData} authUser={user} />}
          {currentPage === 'games' && <GamesPage key="games" />}
          {currentPage === 'manga' && <MangaPage key="manga" userData={userData} authUser={user} />}
          {currentPage === 'memes' && (
            <motion.div key="memes" variants={pageVariants} initial="initial" animate="animate" className="text-center py-20 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
              <Smile className="mx-auto text-slate-700 mb-4 w-16 h-16" />
              <h2 className="text-2xl font-bold text-white">Memes Deck</h2>
              <p className="text-slate-500">Coming soon!</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
