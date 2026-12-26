import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { BASE_DATA } from '@/data/mutaurosiri';
import { STRINGS, StringKey, plain, translate } from '@/lib/i18n';
import { editDistance, isCorrectAnswer, normalize } from '@/lib/answers';
import { itemImageSrc } from '@/lib/mutaurosiri-utils';
import { firstHalf, performanceFor } from '@/lib/performance';
import { asChoice, fullSaying, sayingDetails, shortMeaning } from '@/lib/saying';
import { readJSON, writeJSON } from '@/lib/storage';

const items = Object.values(BASE_DATA).flat();

describe('interface text', () => {
  const keys = Object.keys(STRINGS) as StringKey[];

  it.each(keys)('%s has both languages with the same placeholders', key => {
    const { en, sn } = STRINGS[key];
    const holes = (t: string) => (t.match(/\{\w+\}/g) ?? []).sort();
    expect(en.trim()).not.toBe('');
    expect(sn.trim()).not.toBe('');
    expect(holes(sn)).toEqual(holes(en));
  });

  it('leads with ChiShona in bilingual mode', () => {
    expect(translate('both', 'start')).toEqual({ primary: 'Tanga', secondary: 'Start' });
    expect(translate('en', 'start')).toEqual({ primary: 'Start' });
    expect(translate('sn', 'start')).toEqual({ primary: 'Tanga' });
  });

  it('fills placeholders', () => {
    expect(plain('both', 'progress', { n: 2, total: 5 })).toBe('2 pa5 (2 of 5)');
  });
});

describe('built-in content', () => {
  it.each(items.map(i => [i.prompt, i] as const))('%s has a drawn picture and accepts its own answer', (_, item) => {
    const file = `public${itemImageSrc(item.image)}`;
    expect(existsSync(file)).toBe(true);
    const svg = new DOMParser().parseFromString(readFileSync(file, 'utf8'), 'image/svg+xml');
    expect(svg.querySelector('parsererror')).toBeNull();
    expect(svg.documentElement.getAttribute('viewBox')).toBe('0 0 240 180');
    expect(isCorrectAnswer(item.answer, item)).toBe(true);
  });

  it('keeps the brand images light', () => {
    for (const f of ['public/brand/emblem.webp', 'public/icon-192.png', 'public/icon-512.png', 'public/icon-maskable-512.png', 'src/app/icon.png']) {
      expect(statSync(f).size, f).toBeLessThan(120_000);
    }
  });

  it('has every icon the manifest names', () => {
    const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf8')) as { icons: { src: string }[] };
    for (const icon of manifest.icons) expect(existsSync(`public${icon.src}`)).toBe(true);
  });
});

describe('prompts', () => {
  it('drops the blank from a proverb', () => {
    expect(firstHalf('Tsuro pfupi haitemi ____')).toBe('Tsuro pfupi haitemi');
    expect(firstHalf('No blank here')).toBe('No blank here');
    expect(BASE_DATA.proverbs.every(p => !firstHalf(p.prompt).includes('_'))).toBe(true);
  });

  it('gives every built-in ideophone its own act, and others a pulse', () => {
    const acts = BASE_DATA.ideophones.map(performanceFor);
    expect(new Set(acts).size).toBe(5);
    expect(acts).not.toContain('pulse');
    expect(performanceFor({ prompt: ' NDO-O ' })).toBe('darken');
    expect(performanceFor({ prompt: 'Bha' })).toBe('pulse');
  });
});

describe('checking a typed answer', () => {
  const find = (prompt: string) => items.find(i => i.prompt.startsWith(prompt))!;

  it.each(['a', 'e', '.', ' ', '?!', 'to', 'the', 'it is'])('never accepts %j', given => {
    expect(items.filter(i => isCorrectAnswer(given, i))).toEqual([]);
  });

  it.each([
    ['Ndo-o', 'not dark at all'],
    ['Ndo-o', 'dar'],
    ['Ngwe-e', 'night'],
    ['Kufuga', 'to live'],
    ['Kudya', 'cattle'],
    ['Tsuro', 'uswa'],
    ['Tsuro', 'urefu uswa'],
  ])('%s: rejects %j', (prompt, given) => expect(isCorrectAnswer(given, find(prompt))).toBe(false));

  it.each([
    ['Tsuro', 'uswa urefu'],
    ['Tsuro', '  USWA   Urefu. '],
    ['Tsuro', 'uswa uref'],
    ['Tsuro', 'Tsuro pfupi haitemi uswa urefu'],
    ['Mombe', 'ikama wakaringa nzra'],
    ['Kufuga', 'it means to die'],
    ['Kudya', 'marry'],
    ['Kudya', 'pay bride wealth'],
    ['Ndo-o', 'darknes'],
    ['Kuita bhande', 'very close friends'],
  ])('%s: accepts %j', (prompt, given) => expect(isCorrectAnswer(given, find(prompt))).toBe(true));

  it('does not mistake one saying for another', () => {
    for (const group of Object.values(BASE_DATA))
      for (const item of group) for (const other of group) if (other !== item) expect(isCorrectAnswer(other.answer, item), `${other.answer} for ${item.prompt}`).toBe(false);
  });

  it('normalises and measures', () => {
    expect(normalize(' Pfe-e! ')).toBe('pfee');
    expect(normalize('café, bar')).toBe('cafe bar');
    expect(editDistance('uswa', 'uswa')).toBe(0);
    expect(editDistance('kitten', 'sitting')).toBe(3);
    expect(editDistance('', 'abc')).toBe(3);
  });
});

describe('describing a saying', () => {
  it('joins proverbs and keeps the rest whole', () => {
    expect(fullSaying('proverbs', BASE_DATA.proverbs[0])).toBe('Tsuro pfupi haitemi uswa urefu');
    expect(fullSaying('metaphors', BASE_DATA.metaphors[1])).toBe('Kudya danga');
  });

  it('has a meaning for every saying', () => {
    for (const genre of ['proverbs', 'metaphors', 'ideophones'] as const)
      for (const item of BASE_DATA[genre]) {
        expect(shortMeaning(genre, item)).toBeTruthy();
        expect(sayingDetails(genre, item).every(([, text]) => text)).toBe(true);
      }
  });

  it('writes a sentence as a choice', () => expect(asChoice('To eat the kraal.')).toBe('to eat the kraal'));

  it('uses the corrected proverb meanings', () => {
    const text = JSON.stringify(BASE_DATA.proverbs);
    expect(text).not.toMatch(/flies|fox goes|no helper/i);
    expect(text).toMatch(/jackal/);
  });
});

describe('sounds', () => {
  it('stay small enough for mobile data', () => {
    const total = readdirSync('public/sounds').reduce((n, f) => n + statSync(`public/sounds/${f}`).size, 0);
    expect(total).toBeLessThan(400_000);
  });

  it('are all where the code looks for them', () => {
    const used = [...readFileSync('src/context/AudioContext.tsx', 'utf8').matchAll(/'(\/sounds\/[^']+)'/g)].map(m => m[1]);
    expect(used).toHaveLength(4);
    for (const f of used) expect(existsSync(`public${f}`), f).toBe(true);
  });
});

describe('storage', () => {
  it('round-trips, and falls back on damaged data', () => {
    writeJSON('k', { a: 1 });
    expect(readJSON('k', null)).toEqual({ a: 1 });
    localStorage.setItem('k', '{oops');
    expect(readJSON('k', 'fallback')).toBe('fallback');
  });

  it('does not throw when storage is blocked', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => writeJSON('k', 1)).not.toThrow();
    spy.mockRestore();
  });
});
