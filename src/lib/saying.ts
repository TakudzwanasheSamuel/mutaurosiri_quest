import type { MutaurosiriCategory, MutaurosiriItem } from '@/data/mutaurosiri';
import type { StringKey } from './i18n';
import { firstHalf } from './performance';

/** The whole saying: both halves of a proverb, or the metaphor or ideophone itself. */
export function fullSaying(genre: MutaurosiriCategory, item: MutaurosiriItem): string {
  return genre === 'proverbs' ? `${firstHalf(item.prompt)} ${item.answer}` : item.prompt;
}

/** What a saying means, in a line. Used where there is room for only one. */
export function shortMeaning(genre: MutaurosiriCategory, item: MutaurosiriItem): string {
  if (genre === 'proverbs') return item.explanation;
  return genre === 'metaphors' ? item.answer : item.english;
}

/** Label and text for each thing worth knowing about a saying. */
export function sayingDetails(genre: MutaurosiriCategory, item: MutaurosiriItem): [StringKey, string][] {
  if (genre === 'proverbs')
    return [
      ['literally', item.english],
      ['meaning', item.explanation],
    ];
  if (genre === 'metaphors')
    return [
      ['literally', item.english],
      ['meaning', item.answer],
      ['whenUsed', item.explanation],
    ];
  return [
    ['meaning', item.answer],
    ['literally', item.english],
    ['whenUsed', item.explanation],
  ];
}

/** "To eat the kraal." as a choice among meanings: "to eat the kraal". */
export function asChoice(text: string): string {
  const t = text.trim().replace(/\.$/, '');
  return t.charAt(0).toLowerCase() + t.slice(1);
}
