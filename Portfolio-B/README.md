# Portfolio-B — Windows 95

Mughees Aamir's Windows 95 desktop portfolio. Teal wallpaper, shortcut icons, draggable windows with title bars, a Start menu, and a taskbar. Every section of the portfolio lives in its own window.

Built with React 19 + TypeScript + Vite. No Tailwind, no Framer Motion — the visual design is pure CSS (`src/designs/win95/win95.css`) with hand-drawn pixel icons (`src/designs/win95/icons.tsx`).

## Run

```bash
cd Portfolio-B
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

## Build

```bash
cd Portfolio-B
npm run build
```

Output: `dist/index.html` plus the image/font assets Vite emits.

Preview the build:

```bash
npm run preview
```

## Deployment

Static deploy to any host that serves `dist/`: Vercel, Netlify, GitHub Pages, Cloudflare Pages, etc. Point the host at the `Portfolio-B/dist` folder (or let the build pipeline publish from `dist`).

## Content

Content is typed in `src/content/profile.ts`. All values are placeholders except `name` and `university`. Replace every `[PLACEHOLDER: ...]` with real content before publishing.

Projects need:
- `name`, `blurb`, `tags`, `href` (repo or live URL)

Certifications need:
- `name`, `issuer`, `href` (badge URL)

Contact links need real URLs for LinkedIn, email, and GitHub.

## Interactions

- Double-click a desktop icon to open a window (single tap on touch).
- Drag any window by its title bar.
- Minimise, maximise, and close from the title bar buttons.
- Switch open windows from the taskbar.
- Open anything from the Start menu.
- Shut Down shows the classic "safe to turn off" screen; click anywhere to come back.

## Notes

- No design selector. This is a single design app.
- `prefers-reduced-motion: reduce` disables all transitions/animations.
- External links open in a new tab with `rel="noreferrer"`.
- The window state, Start menu, taskbar, and shutdown screen are self-contained in `src/designs/win95/Win95App.tsx`.
