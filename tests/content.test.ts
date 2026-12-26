import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET as getContent } from '@/app/api/content/route';
import { GET as getMedia } from '@/app/media/[id]/route';
import { BASE_DATA } from '@/data/mutaurosiri';
import { buildRows } from '@/lib/admin/rows';
import type { Approved, Draft } from '@/lib/admin/types';
import { NOTHING_PUBLISHED, Saying, buildContent, changes, fromItem, parsePublished, parseSaying, problems } from '@/lib/content';
import { decodeFields } from '@/lib/firestore-rest';

const saying: Saying = fromItem('proverbs', BASE_DATA.proverbs[0]);

describe('reading published content', () => {
  it('accepts every built-in saying', () => {
    for (const genre of ['proverbs', 'metaphors', 'ideophones'] as const)
      for (const item of BASE_DATA[genre]) {
        const s = fromItem(genre, item);
        expect(problems(s)).toEqual([]);
        expect(parseSaying(s)).toEqual(s);
      }
  });

  it.each([
    ['nothing', null],
    ['no answer', { ...saying, answer: ' ' }],
    ['a strange genre', { ...saying, genre: 'songs' }],
    ['a picture from another site', { ...saying, image: 'https://example.com/x.png' }],
    ['a script as a picture', { ...saying, image: 'javascript:alert(1)' }],
    ['a text id', { ...saying, id: '1' }],
  ])('refuses %s', (_, bad) => {
    expect(parseSaying(bad)).toBeNull();
  });

  it('drops only the broken entries', () => {
    const p = parsePublished({ items: { 1: saying, 2: { removed: true }, 3: { prompt: 'x' }, 9: saying }, showUnchecked: false });
    expect(Object.keys(p.items)).toEqual(['1', '2']);
    expect(p.showUnchecked).toBe(false);
    expect(parsePublished('nonsense')).toEqual(NOTHING_PUBLISHED);
  });

  it('can move a saying to another genre, and hide what is unchecked', () => {
    const c = buildContent(BASE_DATA, { items: { 1: { ...saying, genre: 'metaphors' } }, showUnchecked: false });
    expect(c.proverbs).toEqual([]);
    expect(c.metaphors.map(i => [i.id, i.checked])).toEqual([[1, true]]);
    expect(buildContent(BASE_DATA, NOTHING_PUBLISHED).proverbs.every(i => i.checked === false)).toBe(true);
  });
});

describe('checking and comparing', () => {
  it('lists what is missing', () => {
    expect(problems({ ...saying, clue: '', image: '', explanation: 'x'.repeat(601) })).toEqual(['Hint is empty.', 'What it means is longer than 600 characters.', 'Choose a picture.']);
  });

  it('shows only the fields that changed', () => {
    expect(changes(saying, { ...saying, accept: ['a', 'b'], clue: 'New' })).toEqual([
      { field: 'Other accepted answers', before: '', after: 'a, b' },
      { field: 'Hint', before: saying.clue, after: 'New' },
    ]);
  });

  it('builds the reviewers’ list from what is built in, approved and drafted', () => {
    const approved: Approved[] = [
      { id: '1', content: { ...saying, clue: 'Better' }, removed: false, byName: 'A', approvedByName: 'B', approvedAt: 1 },
      { id: '2', content: null, removed: true, byName: 'A', approvedByName: 'B', approvedAt: 1 },
    ];
    const drafts: Draft[] = [{ id: '77', kind: 'edit', content: { ...saying, id: 77 }, status: 'open', by: 'a', byName: 'A', at: 1 }];
    const rows = Object.fromEntries(buildRows({ approved, drafts }).map(r => [r.id, r]));
    expect(Object.keys(rows)).toHaveLength(16);
    expect(rows[1]).toMatchObject({ state: 'approved', live: { clue: 'Better' } });
    expect(rows[2]).toMatchObject({ state: 'removed', live: null });
    expect(rows[3].state).toBe('unchecked');
    expect(rows[77]).toMatchObject({ state: 'new', live: null });
  });
});

describe('server routes', () => {
  afterEach(() => vi.unstubAllGlobals());
  const firestore = (fields: unknown, status = 200) => vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(Response.json({ fields }, { status }))));
  const media = (id: string) => getMedia(new Request('http://x/'), { params: Promise.resolve({ id }) });

  it('decodes Firestore values', () => {
    expect(
      decodeFields({
        s: { stringValue: 'a' },
        i: { integerValue: '5' },
        d: { doubleValue: 1.5 },
        b: { booleanValue: false },
        n: { nullValue: null },
        l: { arrayValue: { values: [{ stringValue: 'x' }] } },
        e: { arrayValue: {} },
        m: { mapValue: { fields: { k: { integerValue: '1' } } } },
      }),
    ).toEqual({ s: 'a', i: 5, d: 1.5, b: false, n: null, l: ['x'], e: [], m: { k: 1 } });
  });

  it('serves content with a short cache', async () => {
    firestore({ items: { mapValue: { fields: { 2: { mapValue: { fields: { removed: { booleanValue: true } } } } } } }, showUnchecked: { booleanValue: true } });
    const res = await getContent();
    expect(await res.json()).toEqual({ items: { 2: { removed: true } }, showUnchecked: true });
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=60');
  });

  it('starts empty before anything is published, and says so when the database fails', async () => {
    firestore({}, 404);
    expect(await (await getContent()).json()).toEqual(NOTHING_PUBLISHED);
    firestore({}, 500);
    const res = await getContent();
    expect(res.status).toBe(503);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('serves pictures, and nothing else', async () => {
    firestore({ data: { stringValue: Buffer.from('pic').toString('base64') }, type: { stringValue: 'image/webp' } });
    const ok = await media('abcdefghij12');
    expect(ok.headers.get('Content-Type')).toBe('image/webp');
    expect(ok.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(await ok.text()).toBe('pic');
    firestore({ data: { stringValue: 'PHNjcmlwdD4=' }, type: { stringValue: 'text/html' } });
    expect((await media('abcdefghij12')).status).toBe(404);
    expect((await media('../users')).status).toBe(404);
  });
});
