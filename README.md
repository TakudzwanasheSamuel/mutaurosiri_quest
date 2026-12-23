# Mutaurosiri Quest

**Mutaurosiri Quest** is a Progressive Web App for learning **Shona oral literature**: **proverbs** (*tsumo*), **metaphors** (*madimikira*), and **ideophones** (*nyaudzosingwi*). It supports heritage-based and bilingual learning with **illustrated clue images**, **text answers**, **pronunciation** via the Web Speech API, and **local progress** stored in the browser.

The canonical app lives in this repo (Next.js). A static **HTML/CSS/JS prototype** is kept under [`mutaurosiri_webapp/mutaurosiri_webapp/`](mutaurosiri_webapp/mutaurosiri_webapp/) for reference.

## Features

- **Three genres, each played its own way**
  - *Tsumo* (proverbs): two stones, one with the first half. Your answer joins them.
  - *Madimikira* (metaphors): a card with the picture the words paint. Answer, and it turns over to the real meaning.
  - *Nyaudzosingwi* (ideophones): the word acts itself out. *Ndo-o* goes dark, *ngwe-e* shines, *ngondongondo* falls apart.
- **English, ChiShona or both**, chosen on the first visit
- **Learn them all**: every saying with its picture and meaning, with search and filters
- **Rounds** with three lives, hints, streaks, stars, ranks and a results screen
- **Speech** through the Web Speech API; prefers Shona/Zimbabwe voices when the device has them
- **Teacher panel** at `/teacher`
- **Progress** saved in the browser; a refresh carries on mid-round

## Design system

Colours come from the logo. Each genre owns one colour: set `data-genre` on an element and its buttons, progress bar and labels follow.

| Role | Colour |
| --- | --- |
| Page | `#f1f5f5` mist |
| Ink and neutral actions | `#17323d` navy |
| Tsumo | `#a8451f` terracotta |
| Madimikira | `#855707` brass |
| Nyaudzosingwi | `#1a667b` river blue |

Fredoka is used for headings and buttons, Andika (made for beginning readers) for everything else. Both ship with the app. No text is smaller than 16px. Tokens live at the top of `src/app/globals.css`, and each component has its own CSS module.

The 15 clue pictures in `public/mutaurosiri/` share one set of rules: a 240 x 180 canvas, a 4px navy outline, flat fills and a background tinted by genre.

## Language check needed

The ChiShona interface text in `src/lib/i18n.ts` is a draft. A fluent speaker must check it before the app is used in schools.

## Scripts

Needs Node.js 22 or newer.

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:9002 |
| `npm run build` then `npm start` | Production build |
| `npm test` | Run the tests |
| `npm run typecheck` | TypeScript check (also enforced by the build) |

## Project structure

```
src/
├── app/                Layout, tokens (globals.css), teacher panel
├── components/
│   ├── App.tsx         Screen switching and back-button handling
│   ├── kit/            Bilingual text, buttons, icons, stars, lives, sheets
│   ├── screens/        Language, Home, Setup, Play, Results, Learn
│   ├── play/           Prompt (one per genre) and AnswerForm
│   └── content/        Pictures, the ideophone stage, the saying sheet
├── context/            Language, game state, audio
├── data/               Built-in sayings
└── lib/                Interface text, rounds, storage, answer checking
tests/                  Vitest and Testing Library
docs/brand/             Full-size logo (not served to visitors)
mutaurosiri_webapp/     Original static prototype (reference only)
```

Built with Next.js 15, React 19 and TypeScript.

## Teacher content

- Unlock with PIN (initial default **1234**).
- New items need prompt, answer, clue, English, explanation, difficulty, and image path (e.g. `/mutaurosiri/your.svg`).
- **Export** downloads `mutaurosiri_teacher_content.json` (custom items only).

## Icons

The app icons in `public/` and `src/app/` and the emblem in `public/brand/` are cut from `docs/brand/mutauro_siri_logo.png`.

## Remote repository

Upstream example: [github.com/TakudzwanasheSamuel/mutaurosiri_quest](https://github.com/TakudzwanasheSamuel/mutaurosiri_quest).

## License

This project was developed to showcase indigenous knowledge integration through modern technology.
