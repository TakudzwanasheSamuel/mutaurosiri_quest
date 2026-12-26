/**
 * The rules of the game, with no React and no browser in them.
 *
 * A round is a list of steps. New sayings are met first, two at a time, then
 * asked. Every question allows two tries. A question that ends with the answer
 * shown comes back once at the end of the round.
 */

import type { MutaurosiriCategory, MutaurosiriItem } from '@/data/mutaurosiri';
import { isCorrectAnswer, normalize } from './answers';

export type Mode = 'tap' | 'type';
export type QuestionKind = 'tiles' | 'meaning' | 'picture' | 'word' | 'type';
/** first: right with no help. helped: right on the second try or after a hint. shown: we gave the answer. */
export type Outcome = 'first' | 'helped' | 'shown';

export interface Question {
  itemId: number;
  kind: QuestionKind;
  /** Item ids to choose from, or LITERAL for the word-for-word meaning. */
  options?: string[];
  /** Words to build the ending from, some of them wrong. */
  tiles?: string[];
  /** True when this question has come back at the end of the round. */
  again?: boolean;
}

export type Step = { type: 'meet'; itemId: number } | { type: 'ask'; question: Question };

export interface RoundResult {
  itemId: number;
  outcome: Outcome;
}

export interface Round {
  genre: MutaurosiriCategory;
  mode: Mode;
  steps: Step[];
  at: number;
  /** Wrong answers given to the current question. */
  wrong: string[];
  hint: boolean;
  outcome: Outcome | null;
  results: RoundResult[];
  done: boolean;
}

export interface SayingProgress {
  /** 0 to 3. One star for each round in which it was right first time. */
  stars: number;
  /** Missed last time, so it comes up sooner. */
  due: boolean;
}

/** Keyed by item id. A saying is new until it has an entry here. */
export type Progress = Record<string, SayingProgress>;

export interface GameState {
  progress: Progress;
  round: Round | null;
}

export const LITERAL = 'literal';
export const ROUND_SIZE = 5;
export const MAX_STARS = 3;
export const TRIES = 2;
const OPTIONS = 4;
const MEET_TOGETHER = 2;
/** How many sayings stay open beyond the ones already learned. */
const OPEN_AHEAD = 5;

export const EMPTY_GAME: GameState = { progress: {}, round: null };

type Random = () => number;

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ── Building a round ───────────────────────────── */

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);

/** Easier sayings are open from the start. Harder ones open as earlier ones earn a star. */
export function openItems(items: MutaurosiriItem[], progress: Progress): MutaurosiriItem[] {
  const learned = items.filter(i => (progress[i.id]?.stars ?? 0) > 0).length;
  return [...items].sort((a, b) => a.difficulty - b.difficulty || a.id - b.id).slice(0, learned + OPEN_AHEAD);
}

/** Missed sayings first, then new ones, then those with the fewest stars. */
export function chooseItems(items: MutaurosiriItem[], progress: Progress, random: Random = Math.random): MutaurosiriItem[] {
  const rank = (i: MutaurosiriItem) => {
    const p = progress[i.id];
    if (!p) return 1;
    return p.due ? 0 : 2 + p.stars;
  };
  return shuffle(openItems(items, progress), random)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, ROUND_SIZE);
}

function tilesFor(item: MutaurosiriItem, items: MutaurosiriItem[], random: Random): string[] | null {
  const right = words(item.answer);
  if (right.length < 2) return null;
  const used = new Set(right.map(normalize));
  const spare = shuffle(
    items.filter(i => i.id !== item.id).flatMap(i => words(i.answer)),
    random,
  ).filter(w => {
    const key = normalize(w);
    if (used.has(key)) return false;
    used.add(key);
    return true;
  });
  const wrong = spare.slice(0, right.length > 2 ? 3 : 2);
  return wrong.length ? shuffle([...right, ...wrong], random) : null;
}

export function buildQuestion(item: MutaurosiriItem, genre: MutaurosiriCategory, items: MutaurosiriItem[], mode: Mode, random: Random = Math.random): Question {
  const typed: Question = { itemId: item.id, kind: 'type' };
  if (mode === 'type') return typed;

  if (genre === 'proverbs') {
    const tiles = tilesFor(item, items, random);
    return tiles ? { itemId: item.id, kind: 'tiles', tiles } : typed;
  }

  const id = String(item.id);
  if (genre === 'metaphors') {
    const others = items.filter(i => i.id !== item.id && normalize(i.answer) !== normalize(item.answer)).map(i => String(i.id));
    if (!others.length) return typed;
    // The word-for-word meaning is always one of the choices: seeing past it is the skill.
    const options = [id, LITERAL, ...shuffle(others, random).slice(0, OPTIONS - 2)];
    return { itemId: item.id, kind: 'meaning', options: shuffle(options, random) };
  }

  const kind = random() < 0.5 ? 'picture' : 'word';
  const key = (i: MutaurosiriItem) => normalize(kind === 'picture' ? i.image : i.prompt);
  const seen = new Set([key(item)]);
  const others = shuffle(items, random).filter(i => {
    if (seen.has(key(i))) return false;
    seen.add(key(i));
    return true;
  });
  if (!others.length) return typed;
  const options = [id, ...others.slice(0, OPTIONS - 1).map(i => String(i.id))];
  return { itemId: item.id, kind, options: shuffle(options, random) };
}

export function buildRound(genre: MutaurosiriCategory, items: MutaurosiriItem[], progress: Progress, mode: Mode, random: Random = Math.random): Round {
  const chosen = chooseItems(items, progress, random);
  const ask = (item: MutaurosiriItem): Step => ({ type: 'ask', question: buildQuestion(item, genre, items, mode, random) });
  const known = chosen.filter(i => progress[i.id]);
  const fresh = chosen.filter(i => !progress[i.id]).sort((a, b) => a.difficulty - b.difficulty);

  const steps: Step[] = known.map(ask);
  for (let i = 0; i < fresh.length; i += MEET_TOGETHER) {
    const group = fresh.slice(i, i + MEET_TOGETHER);
    steps.push(...group.map((item): Step => ({ type: 'meet', itemId: item.id })), ...group.map(ask));
  }
  return { genre, mode, steps, at: 0, wrong: [], hint: false, outcome: null, results: [], done: steps.length === 0 };
}

/* ── Checking an answer ───────────────────────────── */

export function isRight(question: Question, item: MutaurosiriItem, given: string): boolean {
  if (question.kind === 'type') return isCorrectAnswer(given, item);
  if (question.kind === 'tiles') return normalize(given) === normalize(item.answer);
  return given === String(item.id);
}

/** How many tiles, from the start, are already in the right place. */
export function rightStart(laid: string[], answer: string): number {
  const wanted = words(answer).map(normalize);
  let n = 0;
  while (n < laid.length && normalize(laid[n]) === wanted[n]) n++;
  return n;
}

/* ── Playing ───────────────────────────── */

export type Action =
  | { type: 'start'; round: Round }
  | { type: 'answer'; right: boolean; given: string }
  | { type: 'hint' }
  | { type: 'show' }
  | { type: 'next' }
  | { type: 'leave' };

function resolve(state: GameState, round: Round, outcome: Outcome): GameState {
  const step = round.steps[round.at];
  if (step.type !== 'ask') return state;
  const { question } = step;
  // The second look at a missed question is practice: it changes neither stars nor results.
  if (question.again) return { ...state, round: { ...round, outcome } };

  const before = state.progress[question.itemId]?.stars ?? 0;
  const saying: SayingProgress = {
    stars: outcome === 'first' ? Math.min(MAX_STARS, before + 1) : before,
    due: outcome !== 'first',
  };
  return {
    progress: { ...state.progress, [question.itemId]: saying },
    round: {
      ...round,
      outcome,
      results: [...round.results, { itemId: question.itemId, outcome }],
      steps: outcome === 'shown' ? [...round.steps, { type: 'ask', question: { ...question, again: true } }] : round.steps,
    },
  };
}

export function reduce(state: GameState, action: Action): GameState {
  if (action.type === 'start') return { ...state, round: action.round };
  if (action.type === 'leave') return { ...state, round: null };

  const { round } = state;
  if (!round || round.done) return state;
  const step = round.steps[round.at];

  if (action.type === 'next') {
    // A question must be answered or shown before moving on.
    if (step.type === 'ask' && !round.outcome) return state;
    const at = round.at + 1;
    return { ...state, round: { ...round, at, wrong: [], hint: false, outcome: null, done: at >= round.steps.length } };
  }

  if (step.type !== 'ask' || round.outcome) return state;
  switch (action.type) {
    case 'hint':
      return { ...state, round: { ...round, hint: true } };
    case 'show':
      return resolve(state, round, 'shown');
    case 'answer': {
      if (action.right) return resolve(state, round, round.wrong.length || round.hint ? 'helped' : 'first');
      const tried = { ...round, wrong: [...round.wrong, action.given] };
      return tried.wrong.length >= TRIES ? resolve(state, tried, 'shown') : { ...state, round: tried };
    }
  }
}

/* ── Scores ───────────────────────────── */

export function roundStars(results: RoundResult[]): 0 | 1 | 2 | 3 {
  if (!results.length) return 0;
  const share = results.filter(r => r.outcome === 'first').length / results.length;
  if (share >= 0.8) return 3;
  if (share >= 0.5) return 2;
  return results.some(r => r.outcome !== 'shown') ? 1 : 0;
}

export type Rank = 'starter' | 'explorer' | 'champion' | 'master';

/** Counted in sayings mastered (three stars), so adding content never lowers a rank. */
export function rankFor(mastered: number): Rank {
  if (mastered >= 15) return 'master';
  if (mastered >= 8) return 'champion';
  if (mastered >= 3) return 'explorer';
  return 'starter';
}

export function summary(items: MutaurosiriItem[], progress: Progress) {
  const stars = items.map(i => progress[i.id]?.stars ?? 0);
  const mastered = stars.filter(n => n >= MAX_STARS).length;
  return { stars: stars.reduce((a, b) => a + b, 0), maxStars: items.length * MAX_STARS, mastered, rank: rankFor(mastered) };
}

/* ── Loading saved games ───────────────────────────── */

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Trusts nothing: keeps the good parts of a saved game and drops the rest. */
export function restore(saved: unknown, byId: ReadonlyMap<number, MutaurosiriItem>): GameState {
  if (!isObject(saved)) return EMPTY_GAME;
  const progress: Progress = {};
  if (isObject(saved.progress)) {
    for (const [id, p] of Object.entries(saved.progress)) {
      if (!isObject(p) || typeof p.stars !== 'number' || !Number.isFinite(p.stars)) continue;
      progress[id] = { stars: Math.min(MAX_STARS, Math.max(0, Math.floor(p.stars))), due: p.due === true };
    }
  }
  return { progress, round: isRound(saved.round, byId) ? saved.round : null };
}

function isRound(v: unknown, byId: ReadonlyMap<number, MutaurosiriItem>): v is Round {
  if (!isObject(v) || !Array.isArray(v.steps) || !Array.isArray(v.wrong) || !Array.isArray(v.results)) return false;
  if (typeof v.at !== 'number' || v.at < 0 || (!v.done && v.at >= v.steps.length)) return false;
  // A saying that has since been removed would leave a hole in the round.
  const known = (id: unknown) => typeof id === 'number' && byId.has(id);
  return v.steps.every((s: unknown) => {
    if (!isObject(s)) return false;
    if (s.type === 'meet') return known(s.itemId);
    const q = s.question;
    if (!isObject(q) || !known(q.itemId)) return false;
    // Tiles from before an edit might no longer spell the answer.
    const item = byId.get(q.itemId as number)!;
    const { tiles } = q;
    if (Array.isArray(tiles) && !words(item.answer).every(w => tiles.includes(w))) return false;
    return !Array.isArray(q.options) || q.options.every(o => o === LITERAL || known(Number(o)));
  });
}
