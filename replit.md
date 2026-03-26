# Galaxy Games

A React + Vite web app by godzilagamerz58. Features a landing page, profile management, embedded games, manga reading, Discord-style chat with friends, and a space background theme picker.

## Stack

- React 18 + Vite
- Tailwind CSS
- Framer Motion
- Lucide React icons
- localStorage (all persistence — no backend required)

## Structure

- `src/App.jsx` — All components and pages in one file
- `src/main.jsx` — React entry point
- `src/index.css` — Tailwind CSS imports
- `index.html` — HTML entry point
- `vite.config.js` — Vite config (port 5000, host 0.0.0.0)

## Running

```bash
npm run dev
```

Runs on port 5000.

## localStorage Keys

- `galaxy-games-profile` — `{ name, avatar, bg, favorites, updatedAt }`
- `galaxy-games-chat` — Array of general chat messages
- `galaxy-games-friends` — Array of `{ id, name }` friend entries

## Pages

- **Landing** — Animated hero with "Welcome to the Galaxy" + "Enter the Galaxy" CTA
- **Account** — Profile (name, avatar upload), 6-theme space background picker
- **Games Vault** — Embedded FNF Indie Cross & Brotato
- **Manga Vault** — JJK Volumes 0–2 (AnyFlip/Scribd), heart favorites
- **Chat** — Discord-style layout: #announcements (read-only, pre-seeded) + #general (writable), friends panel with add/remove
- **Memes** — Coming soon placeholder

## Notes

- Firebase was intentionally removed. All data uses localStorage.
- AvatarBubble uses `nameColor()` (name hash → deterministic color) for user identity
- Background themes: void, nebula, aurora, solar, cosmic, rose
