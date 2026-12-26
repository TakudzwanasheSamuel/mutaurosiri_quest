import { describe, expect, it } from 'vitest';
import { BASE_DATA, MutaurosiriItem } from '@/data/mutaurosiri';
import {
  Action,
  EMPTY_GAME,
  GameState,
  LITERAL,
  Progress,
  buildQuestion,
  buildRound,
  chooseItems,
  isRight,
  openItems,
  rankFor,
  reduce,
  restore,
  rightStart,
  roundStars,
  summary,
} from '@/lib/game';

const { proverbs, metaphors, ideophones } = BASE_DATA;
const byId = new Map(Object.values(BASE_DATA).flat().map(i => [i.id, i]));

/** Repeatable randomness, so a failure can be reproduced. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}
const seeds = Array.from({ length: 40 }, (_, i) => i + 1);

const makeItem = (id: number, difficulty: number): MutaurosiriItem => ({ ...proverbs[0], id, difficulty, prompt: `P${id} ____`, answer: `one${id} two${id}` });
const seenAll = (items: MutaurosiriItem[], stars = 1): Progress => Object.fromEntries(items.map(i => [i.id, { stars, due: false }]));

const play = (state: GameState, ...actions: Action[]) => actions.reduce(reduce, state);
const right: Action = { type: 'answer', right: true, given: 'x' };
const wrong: Action = { type: 'answer', right: false, given: 'y' };
const next: Action = { type: 'next' };

/** A round with nothing new in it, so it opens straight on a question. */
const started = (progress = seenAll(proverbs)): GameState => ({ progress, round: buildRound('proverbs', proverbs, progress, 'tap', seeded(1)) });
const currentId = (s: GameState) => {
  const step = s.round!.steps[s.round!.at];
  return step.type === 'ask' ? step.question.itemId : step.itemId;
};

describe('choosing sayings', () => {
  it('opens the five easiest, then one more for each learned', () => {
    const items = [makeItem(1, 3), ...[2, 3, 4, 5, 6, 7].map(i => makeItem(i, 1)), makeItem(8, 2)];
    expect(openItems(items, {}).map(i => i.id)).toEqual([2, 3, 4, 5, 6]);
    expect(openItems(items, { 2: { stars: 1, due: false } }).map(i => i.id)).toContain(7);
    expect(openItems(items, { 2: { stars: 0, due: true } })).toHaveLength(5);
  });

  it('takes missed sayings first, then new ones, then the weakest', () => {
    const items = Array.from({ length: 9 }, (_, i) => makeItem(i + 1, 1));
    const progress: Progress = {
      ...seenAll(items.slice(0, 7), 3),
      1: { stars: 1, due: true },
      2: { stars: 1, due: false },
    };
    const chosen = chooseItems(items, progress, seeded(3)).map(i => i.id);
    expect(chosen[0]).toBe(1);
    expect(chosen.slice(1, 3).sort()).toEqual([8, 9]);
    expect(chosen[3]).toBe(2);
    expect(chosen).toHaveLength(5);
  });
});

describe('building a round', () => {
  it('meets each new saying before asking about it', () => {
    for (const seed of seeds) {
      const met = new Set<number>();
      const { steps } = buildRound('proverbs', proverbs, {}, 'tap', seeded(seed));
      expect(steps).toHaveLength(10);
      for (const s of steps) {
        if (s.type === 'meet') met.add(s.itemId);
        else expect(met.has(s.question.itemId)).toBe(true);
      }
    }
  });

  it('does not introduce sayings already seen', () => {
    expect(started().round!.steps.every(s => s.type === 'ask')).toBe(true);
  });

  it('is over at once when there is nothing to play', () => {
    expect(buildRound('proverbs', [], {}, 'tap').done).toBe(true);
  });
});

describe('questions', () => {
  it.each(seeds)('can always be answered, and have one right choice (seed %i)', seed => {
    const random = seeded(seed);
    for (const [genre, items] of [['proverbs', proverbs], ['metaphors', metaphors], ['ideophones', ideophones]] as const)
      for (const item of items) {
        const q = buildQuestion(item, genre, items, 'tap', random);
        if (q.kind === 'tiles') {
          const bag = [...q.tiles!];
          for (const w of item.answer.split(' ')) {
            expect(bag).toContain(w);
            bag.splice(bag.indexOf(w), 1);
          }
          expect(bag.length).toBeGreaterThanOrEqual(2);
          expect(bag.some(w => item.answer.split(' ').includes(w))).toBe(false);
          expect(isRight(q, item, item.answer)).toBe(true);
        } else {
          expect(new Set(q.options).size).toBe(4);
          expect(q.options!.filter(o => isRight(q, item, o))).toEqual([String(item.id)]);
        }
      }
  });

  it('always offers the word-for-word meaning of a metaphor, and it is wrong', () => {
    const q = buildQuestion(metaphors[1], 'metaphors', metaphors, 'tap');
    expect(q.options).toContain(LITERAL);
    expect(isRight(q, metaphors[1], LITERAL)).toBe(false);
  });

  it('asks about ideophones both ways', () => {
    const kinds = new Set(seeds.map(seed => buildQuestion(ideophones[0], 'ideophones', ideophones, 'tap', seeded(seed)).kind));
    expect([...kinds].sort()).toEqual(['picture', 'word']);
  });

  it('asks for typing in the harder mode, or when there is nothing to choose from', () => {
    expect(buildQuestion(metaphors[0], 'metaphors', metaphors, 'type').kind).toBe('type');
    for (const [genre, item] of [['proverbs', proverbs[0]], ['metaphors', metaphors[0]], ['ideophones', ideophones[0]]] as const)
      expect(buildQuestion(item, genre, [item], 'tap').kind).toBe('type');
  });

  it('knows how much of the ending is already right', () => {
    expect(rightStart(['ikama', 'wakaringa', 'nzira'], 'ikama wakaringa nzira')).toBe(3);
    expect(rightStart(['ikama', 'nzira'], 'ikama wakaringa nzira')).toBe(1);
    expect(rightStart(['nzira'], 'ikama wakaringa nzira')).toBe(0);
  });
});

describe('playing', () => {
  it('gives a star for right first time', () => {
    const before = started();
    const id = currentId(before);
    const after = play(before, right);
    expect(after.round).toMatchObject({ outcome: 'first', results: [{ itemId: id, outcome: 'first' }] });
    expect(after.progress[id]).toEqual({ stars: 2, due: false });
  });

  it('never goes past three stars', () => {
    const s = play(started(seenAll(proverbs, 3)), right);
    expect(Math.max(...Object.values(s.progress).map(p => p.stars))).toBe(3);
  });

  it.each([
    ['a second try', [wrong, right]],
    ['a hint', [{ type: 'hint' }, right]],
  ] as [string, Action[]][])('gives no star after %s, and brings the saying back sooner', (_, actions) => {
    const before = started();
    const id = currentId(before);
    const after = play(before, ...actions);
    expect(after.round!.outcome).toBe('helped');
    expect(after.progress[id]).toEqual({ stars: 1, due: true });
    expect(after.round!.steps).toHaveLength(5);
  });

  it.each([
    ['two wrong tries', [wrong, wrong]],
    ['asking to be shown', [{ type: 'show' }]],
  ] as [string, Action[]][])('shows the answer after %s, and asks again once at the end', (_, actions) => {
    const before = started();
    const id = currentId(before);
    let s = play(before, ...actions);
    expect(s.round!.outcome).toBe('shown');
    expect(s.round!.steps).toHaveLength(6);
    s = play(s, next, right, next, right, next, right, next, right, next);
    expect(currentId(s)).toBe(id);
    expect(s.round!.done).toBe(false);
    s = play(s, wrong, wrong);
    expect(s.round!.steps).toHaveLength(6);
    expect(s.round!.results).toHaveLength(5);
    expect(s.progress[id]).toEqual({ stars: 1, due: true });
    expect(play(s, next).round!.done).toBe(true);
  });

  it('takes no stars away for a miss', () => {
    const s = play(started(seenAll(proverbs, 2)), wrong, wrong);
    expect(Object.values(s.progress).every(p => p.stars === 2)).toBe(true);
  });

  it('will not move on from an open question, or score an answered one twice', () => {
    const before = started();
    expect(play(before, next)).toBe(before);
    const answered = play(before, right);
    expect(play(answered, right, wrong, { type: 'hint' }, { type: 'show' })).toBe(answered);
  });

  it('keeps stars when the round is left', () => {
    const s = play(started(), right, { type: 'leave' });
    expect(s.round).toBeNull();
    expect(Object.values(s.progress).some(p => p.stars === 2)).toBe(true);
    expect(play(EMPTY_GAME, right, next)).toBe(EMPTY_GAME);
  });
});

describe('scores', () => {
  const results = (first: number, helped: number, shown: number) =>
    [...Array(first).fill('first'), ...Array(helped).fill('helped'), ...Array(shown).fill('shown')].map((outcome, itemId) => ({ itemId, outcome }));

  it.each([
    [5, 0, 0, 3],
    [4, 0, 1, 3],
    [3, 2, 0, 2],
    [1, 0, 4, 1],
    [0, 1, 4, 1],
    [0, 0, 5, 0],
    [0, 0, 0, 0],
  ])('%i first, %i helped, %i shown is worth %i stars', (f, h, s, stars) => expect(roundStars(results(f, h, s))).toBe(stars));

  it('ranks by sayings mastered', () => {
    expect([0, 2, 3, 7, 8, 14, 15, 99].map(rankFor)).toEqual(['starter', 'starter', 'explorer', 'explorer', 'champion', 'champion', 'master', 'master']);
    expect(summary(proverbs, { 1: { stars: 3, due: false }, 2: { stars: 1, due: false } })).toEqual({ stars: 4, maxStars: 15, mastered: 1, rank: 'starter' });
  });
});

describe('opening a saved game', () => {
  it('brings back a round exactly', () => {
    const s = play(started(), wrong);
    expect(restore(JSON.parse(JSON.stringify(s)), byId)).toEqual(s);
  });

  it.each([null, 'x', 7, [], {}, { progress: 5, round: 'no' }, { round: { steps: [] } }, { round: { steps: [null], wrong: [], results: [], at: 0 } }])('starts clean from %j', saved => {
    expect(restore(saved, byId)).toEqual(EMPTY_GAME);
  });

  it('drops a round whose words no longer spell the answer', () => {
    const s = started();
    const edited = new Map(byId);
    edited.set(currentId(s), { ...byId.get(currentId(s))!, answer: 'something else entirely' });
    expect(restore(s, edited).round).toBeNull();
    expect(restore(s, edited).progress).toEqual(s.progress);
  });

  it('drops a round whose saying has been removed, and repairs bad stars', () => {
    const s = started();
    const fewer = new Map([...byId].filter(([id]) => id !== currentId(s)));
    expect(restore(s, fewer).round).toBeNull();
    expect(restore({ progress: { 1: { stars: 99 }, 2: { stars: 'x' }, 3: { stars: -4, due: true } } }, byId).progress).toEqual({
      1: { stars: 3, due: false },
      3: { stars: 0, due: true },
    });
  });
});
