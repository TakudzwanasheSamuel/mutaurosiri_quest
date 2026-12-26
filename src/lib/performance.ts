import type { MutaurosiriItem } from '@/data/mutaurosiri';

/** How an ideophone acts itself out on screen. */
export type Performance = 'dart' | 'darken' | 'shine' | 'stare' | 'crumble' | 'pulse';

const BY_WORD: Record<string, Performance> = {
  'pfe-e': 'dart',
  'ndo-o': 'darken',
  'ngwe-e': 'shine',
  'nde-e': 'stare',
  ngondongondo: 'crumble',
};

/** Words added by reviewers have no special act, so they simply pulse. */
export function performanceFor(item: Pick<MutaurosiriItem, 'prompt'>): Performance {
  return BY_WORD[item.prompt.trim().toLowerCase()] ?? 'pulse';
}

/** "Tsuro pfupi haitemi ____" without the blank: the half the learner is given. */
export function firstHalf(prompt: string): string {
  return prompt.replace(/[_\s.…-]*_+[_\s.…-]*$/, '').trim();
}
