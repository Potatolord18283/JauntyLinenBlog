           style={{
                background: `radial-gradient(ellipse at top left, ${m.accent}30 0%, transparent 60%)`,
              }}
            />
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{
                background: `radial-gradient(ellipse at bottom right, ${m.accent}25 0%, transparent 65%)`,
              }}
            />
            {/* Spine accent bar */}
            <div
              className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
              style={{ background: m.accent }}
            />
            {/* Content */}
            <div className="relative z-10 p-6 pl-7 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span
                  className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded-full border"
                  style={{
                    color: m.accent,
                    borderColor: `${m.accent}50`,
                    background: `${m.accent}15`,
                  }}
                >
                  {m.tag}
                </span>
                <button
                  onClick={(e) => toggleFav(e, m.id)}
                  className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-90"
                  style={{
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <Heart
                    size={13}
                    className={
                      favorites.includes(m.id)
                        ? "text-pink-400 fill-pink-400"
                        : "text-white/30"
                    }
                  />
                </button>
              </div>
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-widest mb-1.5"
                  style={{ color: m.accent }}
                >
                  JUJUTSU KAISEN
                </p>
                <h3 className="text-lg font-extrabold text-white leading-tight">
                  {m.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{m.subtitle}</p>
                <div
                  className="flex items-center gap-1.5 mt-4 text-xs font-bold transition-colors duration-200"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "rgba(255,255,255,0.9)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "rgba(255,255,255,0.35)")
                  }
                >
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

// ─── Memes Page ───────────────────────────────────────────────────────────────
const MemesPage = () => (
  <motion.div
    variants={pv}
    initial="initial"
    animate="animate"
    className="flex flex-col items-center justify-center py-28 gap-5"
  >
    <Glass className="w-20 h-20 flex items-center justify-center">
      <Smile size={32} className="text-slate-600" />
    </Glass>
    <div className="text-center">
      <h2 className="text-xl font-extrabold text-white">Memes Deck</h2>
      <p className="text-slate-500 text-sm mt-1">
        Something very funny is loading
      </p>
    </div>
    <div className="flex gap-2 mt-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-purple-500"
          animate={{ y: [0, -5, 0] }}
          transition={{
            duration: 0.8,
            delay: i * 0.15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  </motion.div>
);

// ─── Landing Page ────────────────────────────────────────────────────────────
const LandingPage = ({ onEnter }) => {
  const floatVariants = {
    animate: {
      y: [0, -14, 0],
      transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
    },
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
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto"
          style={{
            background: "linear-gradient(135deg,#7c3aed,#db2777)",
            boxShadow:
              "0 0 60px rgba(124,58,237,0.55), 0 0 120px rgba(219,39,119,0.2)",
          }}
        >
          <Rocket size={44} className="text-white" />
        </div>
      </motion.div>

      {/* Headline */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
        }}
      >
        <h1
          className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-4"
          style={{
            background:
              "linear-gradient(135deg,#e2d9f3 0%,#c4b5fd 30%,#f9a8d4 70%,#fff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Welcome to
          <br />
          the Galaxy
        </h1>
        <p className="text-lg md:text-xl text-slate-400 font-medium max-w-md mx-auto leading-relaxed">
          Start your adventure today
        </p>
      </motion.div>

      {/* Divider line */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{
          scaleX: 1,
          opacity: 1,
          transition: { delay: 0.5, duration: 0.6 },
        }}
        className="w-16 h-px my-8 rounded-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(167,139,250,0.6), transparent)",
        }}
      />

      {/* Author credit */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.6, duration: 0.6 } }}
        className="text-xs font-bold uppercase tracking-widest text-slate-600 mb-10"
      >
        by <span className="text-purple-400/80">godzilagamerz58</span>
      </motion.p>

      {/* CTA button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { delay: 0.75, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        }}
      >
        <motion.button
          whileHover={{
            scale: 1.05,
            boxShadow:
              "0 0 40px rgba(124,58,237,0.6), 0 0 80px rgba(219,39,119,0.25)",
          }}
          whileTap={{ scale: 0.97 }}
          onClick={onEnter}
          className="flex items-center gap-3 px-10 py-4 rounded-full text-base font-extrabold text-white tracking-wide"
          style={{
            background: "linear-gradient(135deg,#7c3aed,#db2777)",
            boxShadow:
              "0 0 30px rgba(124,58,237,0.45), 0 0 60px rgba(219,39,119,0.15)",
          }}
        >
          <Rocket size={20} /> Enter the Galaxy
        </motion.button>
      </motion.div>

      {/* Floating stars decoration */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/20"
          style={{
            width: 3 + (i % 3),
            height: 3 + (i % 3),
            left: `${10 + i * 14}%`,
            top: `${20 + (i % 3) * 20}%`,
          }}
          animate={{ opacity: [0.2, 0.9, 0.2], y: [0, -8, 0] }}
          transition={{
            duration: 2.5 + i * 0.4,
            delay: i * 0.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </motion.div>
  );
};

// ─── App Root ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    setUserData(loadUserData());
  }, []);

  const theme = userData?.bg || "void";
  const isLanding = page === "landing";

  return (
    <div
      className="min-h-screen text-slate-200 font-sans"
      style={{ background: BG_THEMES[theme]?.base || "#020412" }}
    >
      <StarField theme={theme} />
      {!isLanding && (
        <Navbar currentPage={page} setPage={setPage} user={userData} />
      )}
      <AnimatePresence mode="wait">
        {isLanding ? (
          <LandingPage key="landing" onEnter={() => setPage("home")} />
        ) : (
          <motion.main
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.4 } }}
            className="relative z-10 pt-24 pb-20 px-4 max-w-6xl mx-auto"
          >
            <AnimatePresence mode="wait">
              {page === "home" && (
                <HomePage
                  key="home"
                  userData={userData}
                  setUserData={setUserData}
                />
              )}
              {page === "games" && <GamesPage key="games" />}
              {page === "manga" && (
                <MangaPage
                  key="manga"
                  userData={userData}
                  setUserData={setUserData}
                />
              )}
              {page === "memes" && <MemesPage key="memes" />}
            </AnimatePresence>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
