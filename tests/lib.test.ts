import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { BASE_DATA } from '@/data/mutaurosiri';
import { STRINGS, StringKey, plain, translate } from '@/lib/i18n';
import { getRank, isCorrectAnswer, itemImageSrc } from '@/lib/mutaurosiri-utils';
import { firstHalf, performanceFor } from '@/lib/performance';
import { starsForRound } from '@/lib/round';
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

describe('stars and ranks', () => {
  const round = (correct: number, missed: number) => [
    ...Array.from({ length: correct }, (_, i) => ({ itemId: i, outcome: 'correct' as const })),
    ...Array.from({ length: missed }, (_, i) => ({ itemId: 100 + i, outcome: 'missed' as const })),
  ];

  it.each([
    [0, 5, 0],
    [1, 5, 1],
    [3, 5, 2],
    [4, 5, 3],
    [5, 5, 3],
  ])('%i of %i correct earns %i stars', (correct, total, stars) => {
    expect(starsForRound(round(correct, total - correct), total)).toBe(stars);
  });

  it('survives an empty round', () => expect(starsForRound([], 0)).toBe(0));

  it('keeps the original rank thresholds', () => {
    expect([0, 40, 80, 120].map(getRank)).toEqual(['Starter', 'Heritage Explorer', 'Culture Champion', 'Nhaka Master']);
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
