# DevPulse Quiz v2 (React + Vite)

A modern, responsive engineering quiz and assessment platform built with **React 19** and **Vite**. Upgraded from vanilla HTML/CSS/JS with a modular architecture, **180 curated questions across 6 tracks**, lifelines, XP ranks, bookmarks, weak-spot drills, sound effects, and analytics.

## Features

- **180 Questions across 6 Tracks** (30 each — 10 Easy, 10 Medium, 10 Hard):
  - **HTML** — semantics, forms, accessibility, media, Shadow DOM
  - **CSS** — Flexbox, Grid, subgrid, container queries, cascade layers
  - **JavaScript** — closures, event loop, TDZ, WeakMap, AbortController, Proxy
  - **DSA** — arrays, trees, graphs, Dijkstra, Trie, Union-Find, DP
  - **React** *(new)* — hooks, reconciliation, portals, React 19 patterns
  - **Git & Web** *(new)* — Git workflows, HTTP codes, REST, CORS, security headers
- **Smart Practice Modes:** Mixed (All Tracks), Retry Missed Questions, and Saved Bookmarks quiz.
- **Flexible Configuration:** Choose difficulty, question count (`5, 10, 15, 20, 30, All`), timer (`Untimed, 15s, 30s, 60s`), and toggle lifelines.
- **Lifelines & Controls:** 50/50 Hint, `+15s` Extra Time, explicit Skip, Pause/Resume (hides question while paused), and interactive Question Navigator dots.
- **Gamification:** XP earned by difficulty + streak bonus, Developer Rank progress bar (*Rookie → Grandmaster*), and live streak counter.
- **Analytics & Review:** Topic accuracy bars on Dashboard & Results, searchable/filterable Answer Review, Bookmark deck, and one-click Copy Score Summary.
- **Sound & Themes:** Synthesized Web Audio API sound effects (mute toggle) + polished Light/Dark themes.
- **Keyboard Shortcuts:** `1–4` select, `H` 50/50 hint, `B` bookmark, `P` pause/resume, `Enter` next, `Esc` quit.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```
