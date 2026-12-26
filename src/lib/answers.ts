import type { MutaurosiriItem } from '@/data/mutaurosiri';
import { firstHalf } from './performance';

/** Lower case, no accents or punctuation, single spaces. "Pfe-e!" becomes "pfee". */
export function normalize(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-'’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Words that change nothing: "it means to die" is the answer "die". */
const FILLER = new Set(['a', 'an', 'the', 'to', 'it', 'its', 'is', 'means', 'mean', 'someone', 'something', 'very', 'be', 'of', 'when']);

const withoutFiller = (text: string) =>
  text
    .split(' ')
    .filter(w => !FILLER.has(w))
    .join(' ');

/** How many single-letter slips turn one text into the other. */
export function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** Short words must be exact: one letter turns "light" into "night". */
const slipsAllowed = (length: number) => (length < 6 ? 0 : length < 12 ? 1 : 2);

const close = (given: string, wanted: string) => given === wanted || editDistance(given, wanted) <= slipsAllowed(wanted.length);

/** Checks a typed answer. Forgives small spelling slips, but never part of an answer. */
export function isCorrectAnswer(input: string, item: MutaurosiriItem): boolean {
  const given = normalize(input);
  if (!given) return false;
  const wanted = [item.answer, ...item.answer.split('/'), ...(item.accept ?? []), `${firstHalf(item.prompt)} ${item.answer}`]
    .map(normalize)
    .filter(Boolean);
  if (wanted.some(w => close(given, w))) return true;
  const core = withoutFiller(given);
  return !!core && wanted.some(w => withoutFiller(w) !== '' && close(core, withoutFiller(w)));
}
