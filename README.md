# Mutaurosiri Quest

**Mutaurosiri Quest** is a Progressive Web App for learning **Shona oral literature**: **proverbs** (*tsumo*), **metaphors** (*madimikira*), and **ideophones** (*nyaudzosingwi*). It supports heritage-based and bilingual learning with **illustrated clue images**, **text answers**, **pronunciation** via the Web Speech API, and **local progress** stored in the browser.

The canonical app lives in this repo (Next.js). A static **HTML/CSS/JS prototype** is kept under [`mutaurosiri_webapp/mutaurosiri_webapp/`](mutaurosiri_webapp/mutaurosiri_webapp/) for reference.

## Features

- **Three genres** — Proverbs, metaphors, ideophones; shuffle pools per category
- **Clue images** — SVG assets in `public/mutaurosiri/`; optional teacher-defined image paths
- **Answer checking** — Normalised text + optional accepted alternatives (as in the prototype)
- **Hints, lives, streak, score, ranks** — Same game loop flavour as the reference webapp
- **Speech** — Speak prompt / answer; prefers Shona/Zimbabwe voices when the OS exposes them
- **Teacher / admin** — Route [`/teacher`](src/app/teacher/page.tsx): PIN lock, add items, export JSON, change PIN (default **1234**)
- **Persistence** — `localStorage` keys: `mutaurosiri_state_v1`, `mutaurosiri_custom_data_v1`, `mutaurosiri_teacher_pin_v1`
- **Audio** — Background loop while playing; SFX for UI, correct, and wrong answers
- **Branding** — Logo [`public/mutauro_siri_logo.png`](public/mutauro_siri_logo.png); favicon via [`src/app/icon.png`](src/app/icon.png) / [`apple-icon.png`](src/app/apple-icon.png)
- **UI** — Tailwind, glass-style panels, Lucide icons, Framer Motion on landing

## Tech stack

| Layer | Technology |
|--------|------------|
| Framework | Next.js 15 (App Router, Turbopack dev) |
| UI | React 19, Tailwind CSS, Framer Motion |
| Icons | Lucide React |
| State | `MutaurosiriProvider`, `AudioProvider` |
| Audio | HTML5 `Audio` + Web Audio for SFX |
| Components | Radix UI / shadcn-style primitives |
| Language | TypeScript 5 |

## Prerequisites

- **Node.js** 18+
- **npm** (or pnpm/yarn)

## Scripts

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at [http://localhost:9002](http://localhost:9002) |
| `npm run build` | Production build |
| `npm start` | Run production server (after `build`) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

## Project structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout, providers, fonts
│   ├── page.tsx            # Landing + play (learner UI)
│   ├── globals.css         # Game / glass styles
│   ├── teacher/page.tsx    # Teacher admin panel
│   ├── icon.png            # Favicon (copy of logo; picked up by Next.js)
│   └── apple-icon.png      # Apple touch icon
├── context/
│   ├── MutaurosiriContext.tsx   # Categories, pool, scoring, speech, teacher hooks
│   └── AudioContext.tsx         # Loop + SFX, mute (localStorage)
├── components/
│   ├── mutaurosiri/        # IconRound, CategoryIcon
│   └── layout/
│       └── Header.tsx
├── data/
│   └── mutaurosiri.ts      # Bundled items + category labels
├── lib/
│   ├── mutaurosiri-utils.ts     # normalise, merge, image URLs, storage helpers
│   └── mutaurosiri-item-icons.ts # Lucide map per item id for clue headers
└── ai/
    └── dev.ts              # Placeholder (no Genkit flows in this app)

public/
├── mutauro_siri_logo.png   # Marketing / manifest / explicit asset URL
├── mutaurosiri/            # Clue SVGs
├── sounds/                 # game-sound-loop.mp3, option-select.wav, success, wrong
└── manifest.json           # PWA manifest

mutaurosiri_webapp/         # Original static prototype (reference only)
```

## Audio

| Event | File |
|--------|------|
| Play session active | `public/sounds/game-sound-loop.mp3` (loop) |
| Buttons / genre / header actions | `public/sounds/option-select.wav` |
| Correct answer | `public/sounds/success-bell.wav` |
| Wrong answer | `public/sounds/wrong-answer-fail-notification.wav` |

Mute preference is stored separately (`nhaka_audio_muted` in `AudioContext`).

## Teacher content

- Unlock with PIN (initial default **1234**).
- New items need prompt, answer, clue, English, explanation, difficulty, and image path (e.g. `/mutaurosiri/your.svg`).
- **Export** downloads `mutaurosiri_teacher_content.json` (custom items only).

## PWA / icons

- [`public/manifest.json`](public/manifest.json) references the logo.
- For the **browser tab**, Next.js uses `src/app/icon.png`. Keep it in sync with the logo if you change branding (replace the file or recopy from `public/mutauro_siri_logo.png`). Very large PNGs work but smaller files (e.g. 512×512) load faster.

## Remote repository

Upstream example: [github.com/TakudzwanasheSamuel/mutaurosiri_quest](https://github.com/TakudzwanasheSamuel/mutaurosiri_quest).

## License

This project was developed to showcase indigenous knowledge integration through modern technology.
