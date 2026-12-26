# Mutaurosiri Quest

**Mutaurosiri Quest** is a Progressive Web App for learning **Shona oral literature**: **proverbs** (*tsumo*), **metaphors** (*madimikira*), and **ideophones** (*nyaudzosingwi*). It supports heritage-based and bilingual learning with **illustrated clue images**, **text answers**, **pronunciation** via the Web Speech API, and **local progress** stored in the browser.

The canonical app lives in this repo (Next.js). A static **HTML/CSS/JS prototype** is kept under [`mutaurosiri_webapp/mutaurosiri_webapp/`](mutaurosiri_webapp/mutaurosiri_webapp/) for reference.

## Features

- **Three genres, each played its own way**
  - *Tsumo* (proverbs): build the second half from word tiles, and the two stones join.
  - *Madimikira* (metaphors): choose the real meaning, not the word-for-word one, and the card turns over.
  - *Nyaudzosingwi* (ideophones): match words and pictures, both ways. The word then acts itself out: *ndo-o* goes dark, *ngwe-e* shines, *ngondongondo* falls apart.
- **English, ChiShona or both**, chosen on the first visit
- **Learn them all**: every saying with its picture and meaning, with search and filters
- **Typing** as a harder mode. It forgives small spelling slips, but never part of an answer
- **Rounds that teach**: see the rules below
- **Speech** through the Web Speech API; prefers Shona/Zimbabwe voices when the device has them
- **Content admin** at `/admin`, where every change needs a second person's approval
- **Progress** saved in the browser; a refresh carries on mid-round

## Rules of the game

All of these live in `src/lib/game.ts`, which has no React in it, and are covered by `tests/game.test.ts`.

- A round has five sayings: missed ones first, then new ones, then those with the fewest stars.
- A new saying is shown with its meaning before it is asked about.
- Every question allows two tries. After that the answer is shown, and the question comes back once at the end.
- Right first time, with no hint, earns a star. A saying with three stars is mastered. Stars are never taken away.
- Rank counts sayings mastered: 3 for Heritage Explorer, 8 for Culture Champion, 15 for Nhaka Master.
- The five easiest sayings in a genre are open first. Each one learned opens another.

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
| `npm run test:rules` | Test the database rules (needs Java; see `vitest.rules.config.mts`). GitHub runs them on every pull request |
| `npm run typecheck` | TypeScript check (also enforced by the build) |

## Project structure

```
src/
├── app/                Layout, tokens (globals.css), admin page, content and picture routes
├── components/
│   ├── App.tsx         Screen switching and back-button handling
│   ├── kit/            Bilingual text, buttons, icons, stars, lives, sheets
│   ├── screens/        Language, Home, Setup, Play, Results, Learn
│   ├── play/           Prompt (one per genre), tiles, choices, typing, meet card
│   ├── content/        Pictures, the ideophone stage, the saying sheet
│   └── admin/          Sign-in, sayings, editor, approvals, people
├── context/            Language, content, game state, audio
├── data/               Built-in sayings
└── lib/                Game rules, answer checking, interface text, storage
tests/                  Vitest and Testing Library
docs/brand/             Full-size logo (not served to visitors)
mutaurosiri_webapp/     Original static prototype (reference only)
```

Built with Next.js 15, React 19 and TypeScript.

## Content and approval

Reviewers work at `/admin`. Nothing in the game links to it.

1. Someone signs in with Google or email. An admin gives them access under **People**.
2. A reviewer writes or changes a saying and sends it for approval.
3. A **different** reviewer sees exactly what would change, and approves it or sends it back with a reason.
4. Players see an approved change within a minute or two. A round in progress is never changed.

The built-in sayings in `src/data/mutaurosiri.ts` ship with the app. Until they are approved they are marked "still being checked", and an admin can stop them being played.

`firestore.rules` enforces all of this in the database, not only in the screens: nobody can approve their own change, and what is published must match the approved draft exactly.

### The database is shared

The Firebase project `wezalapa` also serves **Nhaka Mutupo**. Mutaurosiri keeps everything under `apps/mutaurosiri`. Publishing rules replaces them for both apps, so `firestore.rules` here holds both sections. If Nhaka Mutupo's rules change, copy them into the first section before publishing.

| Path under `apps/mutaurosiri` | Contents |
| --- | --- |
| `users` | Name, email and role |
| `drafts` | Changes being written or waiting, one for each saying |
| `sayings` | The approved version, who wrote it and who approved it |
| `public/content` | The one document the game reads, through `/api/content` |
| `media` | Pictures added by reviewers, served from `/media/<id>` |
| `notes`, `history` | Comments, and a record of every change |

## Icons

The app icons in `public/` and `src/app/` and the emblem in `public/brand/` are cut from `docs/brand/mutauro_siri_logo.png`.

## Remote repository

Upstream example: [github.com/TakudzwanasheSamuel/mutaurosiri_quest](https://github.com/TakudzwanasheSamuel/mutaurosiri_quest).

## License

This project was developed to showcase indigenous knowledge integration through modern technology.
