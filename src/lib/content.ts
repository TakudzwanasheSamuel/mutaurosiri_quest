/**
 * What the game may show. The built-in sayings ship with the app and work
 * offline. Approved content from the admin side is layered on top: it can
 * replace a built-in saying, add a new one, or remove one.
 */

import type { MutaurosiriCategory, MutaurosiriDataset, MutaurosiriItem } from '@/data/mutaurosiri';

export const GENRES: MutaurosiriCategory[] = ['proverbs', 'metaphors', 'ideophones'];

/** A saying as reviewers write it and the database stores it. */
export interface Saying {
  id: number;
  genre: MutaurosiriCategory;
  prompt: string;
  answer: string;
  /** Other answers that count as right when typing. */
  accept: string[];
  clue: string;
  english: string;
  explanation: string;
  difficulty: number;
  image: string;
  sources: string;
}

export type PublishedItem = Saying | { removed: true };

/** The one document the game reads. */
export interface Published {
  items: Record<string, PublishedItem>;
  /** Built-in sayings nobody has approved yet stay playable, marked "still being checked". */
  showUnchecked: boolean;
}

export const NOTHING_PUBLISHED: Published = { items: {}, showUnchecked: true };

export const isRemoved = (p: PublishedItem | undefined): p is { removed: true } => !!p && 'removed' in p;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const IMAGE = /^(\/mutaurosiri\/[a-z0-9_]+\.svg|\/media\/[A-Za-z0-9]{10,40})$/;
export const isImagePath = (path: string) => IMAGE.test(path);

const TEXT_FIELDS = ['prompt', 'answer', 'clue', 'english', 'explanation', 'image', 'sources'] as const;

/** Reads a saying from outside the app. Returns null rather than let a broken one into the game. */
export function parseSaying(v: unknown): Saying | null {
  if (!isObject(v)) return null;
  const { id, genre, difficulty, accept } = v;
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || !GENRES.includes(genre as MutaurosiriCategory)) return null;
  if (TEXT_FIELDS.some(f => typeof v[f] !== 'string' || !(v[f] as string).trim())) return null;
  if (!isImagePath(v.image as string)) return null;
  return {
    ...(Object.fromEntries(TEXT_FIELDS.map(f => [f, v[f]])) as Pick<Saying, (typeof TEXT_FIELDS)[number]>),
    id,
    genre: genre as MutaurosiriCategory,
    difficulty: difficulty === 2 || difficulty === 3 ? difficulty : 1,
    accept: Array.isArray(accept) ? accept.filter((a): a is string => typeof a === 'string' && !!a.trim()) : [],
  };
}

export function parsePublished(v: unknown): Published {
  if (!isObject(v)) return NOTHING_PUBLISHED;
  const items: Published['items'] = {};
  if (isObject(v.items)) {
    for (const [id, raw] of Object.entries(v.items)) {
      if (isObject(raw) && raw.removed === true) items[id] = { removed: true };
      else {
        const saying = parseSaying(raw);
        if (saying && String(saying.id) === id) items[id] = saying;
      }
    }
  }
  return { items, showUnchecked: v.showUnchecked !== false };
}

const toItem = ({ genre: _genre, accept, ...rest }: Saying): MutaurosiriItem => ({ ...rest, ...(accept.length ? { accept } : {}), checked: true });

export function buildContent(base: MutaurosiriDataset, published: Published): MutaurosiriDataset {
  const out: MutaurosiriDataset = { proverbs: [], metaphors: [], ideophones: [] };
  const seen = new Set<string>();
  for (const genre of GENRES) {
    for (const item of base[genre]) {
      const id = String(item.id);
      seen.add(id);
      const live = published.items[id];
      if (isRemoved(live)) continue;
      if (live) out[live.genre].push(toItem(live));
      else if (published.showUnchecked) out[genre].push({ ...item, checked: false });
    }
  }
  for (const [id, live] of Object.entries(published.items)) if (!seen.has(id) && !isRemoved(live)) out[live.genre].push(toItem(live));
  return out;
}

/* ── For reviewers ───────────────────────────── */

export const BUILT_IN_SOURCE = 'Mutaurosiri concept note';

export function fromItem(genre: MutaurosiriCategory, item: MutaurosiriItem): Saying {
  return {
    id: item.id,
    genre,
    prompt: item.prompt,
    answer: item.answer,
    accept: item.accept ?? [],
    clue: item.clue,
    english: item.english,
    explanation: item.explanation,
    difficulty: item.difficulty,
    image: item.image.startsWith('/') ? item.image : `/mutaurosiri/${item.image}`,
    sources: item.sources ?? BUILT_IN_SOURCE,
  };
}

export const FIELD_LABEL: Record<Exclude<keyof Saying, 'id'>, string> = {
  genre: 'Genre',
  prompt: 'Saying',
  answer: 'Answer',
  accept: 'Other accepted answers',
  clue: 'Hint',
  english: 'In English',
  explanation: 'What it means',
  difficulty: 'Level',
  image: 'Picture',
  sources: 'Source',
};

const LIMITS: Record<Exclude<(typeof TEXT_FIELDS)[number], 'image'>, number> = { prompt: 200, answer: 200, clue: 300, english: 300, explanation: 600, sources: 500 };
export const MAX_ACCEPT = 12;

/** Everything that stops a saying being sent for approval. The database enforces the same rules. */
export function problems(s: Saying): string[] {
  const out: string[] = [];
  for (const f of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    if (!s[f].trim()) out.push(`${FIELD_LABEL[f]} is empty.`);
    else if (s[f].length > LIMITS[f]) out.push(`${FIELD_LABEL[f]} is longer than ${LIMITS[f]} characters.`);
  }
  if (!isImagePath(s.image)) out.push('Choose a picture.');
  if (s.accept.length > MAX_ACCEPT) out.push(`Keep other accepted answers to ${MAX_ACCEPT} or fewer.`);
  return out;
}

/** The fields that differ, for showing a reviewer exactly what would change. */
export function changes(before: Saying | null, after: Saying): { field: string; before: string; after: string }[] {
  const text = (s: Saying | null, f: keyof typeof FIELD_LABEL) => {
    if (!s) return '';
    const v = s[f];
    return Array.isArray(v) ? v.join(', ') : String(v);
  };
  return (Object.keys(FIELD_LABEL) as (keyof typeof FIELD_LABEL)[])
    .map(f => ({ field: FIELD_LABEL[f], before: text(before, f), after: text(after, f) }))
    .filter(c => c.before !== c.after);
}
