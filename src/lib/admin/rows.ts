import { BASE_DATA } from '@/data/mutaurosiri';
import { GENRES, Saying, fromItem } from '@/lib/content';
import type { Approved, Draft, Snapshot } from './types';

export type RowState = 'unchecked' | 'approved' | 'removed' | 'new';

/** One saying as reviewers see it: what is live, and any change on its way. */
export interface Row {
  id: string;
  /** What players see now. Null when it is new or has been removed. */
  live: Saying | null;
  state: RowState;
  draft: Draft | null;
  approved: Approved | null;
  /** The version to show in lists: the draft if it has one, else the live or original text. */
  shown: Saying;
}

export const BUILT_IN = new Map(GENRES.flatMap(genre => BASE_DATA[genre].map(item => [String(item.id), fromItem(genre, item)] as const)));

export function buildRows({ drafts, approved }: Pick<Snapshot, 'drafts' | 'approved'>): Row[] {
  const draftOf = new Map(drafts.map(d => [d.id, d]));
  const approvedOf = new Map(approved.map(a => [a.id, a]));
  const ids = new Set([...BUILT_IN.keys(), ...approvedOf.keys(), ...draftOf.keys()]);
  const rows: Row[] = [];
  for (const id of ids) {
    const a = approvedOf.get(id) ?? null;
    const draft = draftOf.get(id) ?? null;
    const original = BUILT_IN.get(id) ?? null;
    const live = a ? a.content : original;
    const state: RowState = a ? (a.removed ? 'removed' : 'approved') : original ? 'unchecked' : 'new';
    const shown = draft?.content ?? live ?? original;
    if (shown) rows.push({ id, live, state, draft, approved: a, shown });
  }
  return rows.sort((x, y) => GENRES.indexOf(x.shown.genre) - GENRES.indexOf(y.shown.genre) || x.shown.prompt.localeCompare(y.shown.prompt));
}

export const STATE_LABEL: Record<RowState, string> = { unchecked: 'Not checked yet', approved: 'Approved', removed: 'Removed', new: 'New' };
export const DRAFT_LABEL: Record<Draft['status'], string> = { open: 'Draft', submitted: 'Waiting for approval', returned: 'Sent back' };

export const blankSaying = (id: number): Saying => ({
  id,
  genre: 'proverbs',
  prompt: '',
  answer: '',
  accept: [],
  clue: '',
  english: '',
  explanation: '',
  difficulty: 1,
  image: '',
  sources: '',
});
