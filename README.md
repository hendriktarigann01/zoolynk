# Zoolynk

Interactive 3D wildlife exploration web game for children ages 3-12, built with Next.js, React Three Fiber, and Three.js.

## Features

- **3 Open-World 3D Biomes (60 Species)**:
  - **Terumbu Karang** (submarine exploration)
  - **Hutan Tropis Indonesia** (drone exploration)
  - **Sungai & Rawa** (riverboat exploration)
- **Guided Discovery Loop**: Story slides with Indonesian voice sprites, interactive mini-games, adaptive quizzes, and a 2D wildlife encyclopedia (`/koleksi`) with real-world size comparisons and animal calls.
- **Gamification & Audio**: Daily goals, 12 achievement stickers, biome-specific Web Audio ambient soundscapes with separate volume controls.
- **Parent Area (`/orang-tua`)**: Multi-child profiles, play-time reminders, PIN lock, learning insights, and optional Supabase sync.
- **PWA Support**: Web app manifest and service worker caching for 3D models, audio sprites, and wildlife cards.

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript
- **3D & Audio**: Three.js, React Three Fiber, Drei, Web Audio API
- **State & Validation**: Zustand, Zod
- **Backend (Optional)**: Supabase (Auth, PostgreSQL, RLS)
- **Testing**: Vitest, Playwright

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables (optional for local guest mode; required for Supabase sync):

```bash
cp .env.example .env
```

3. Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests (Vitest) |
| `npm run test:e2e` | Run end-to-end tests (Playwright) |
| `npm run validate:content` | Validate 60-species content schema |
| `npm run check:budget` | Verify per-region asset size (< 8 MB) and GLB triangle budgets (<= 10k) |
| `npm run db:migrate` | Run Supabase SQL migrations |
| `npm run db:verify` | Verify Supabase schema and RLS |
