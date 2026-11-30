# Portfolio-A — Retro CRT

Mughees Aamir's retro CRT portfolio. Phosphor terminal on a lit tube: typing hero, scanlines, sticky terminal rail, and projects as a directory table.

Built with React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion.

## Run

```bash
cd Portfolio-A
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

## Build

```bash
cd Portfolio-A
npm run build
```

Output: `dist/index.html` (single file, JS + CSS + font CSS inlined by `vite-plugin-singlefile`; images listed as separate assets).

Preview the build:

```bash
npm run preview
```

## Deployment

Static deploy to any host that serves a single `index.html` and the image assets from `dist/`: Vercel, Netlify, GitHub Pages, Cloudflare Pages, etc. Point the host at the `Portfolio-A/dist` folder (or let the build pipeline publish from `dist`).

## Content

Content is typed in `src/content/profile.ts`. All values are placeholders except `name` and `university`. Replace every `[PLACEHOLDER: ...]` with real content before publishing.

Projects need:
- `name`, `blurb`, `tags`, `href` (repo or live URL)
- `image`: path to a local asset in `src/assets/` or leave blank for the placeholder panel

## Assets

Project screenshots belong in `src/assets/`. Do not ship Eshwar Vijay's screenshots. Use your own photos or inline SVG/CSS replacements.

## Notes

- No design selector. This is a single design app.
- `prefers-reduced-motion` is honored: motion animations disable and the sweep effect is hidden.
- External links open in a new tab with `rel="noreferrer"`.
