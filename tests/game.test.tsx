import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useMutaurosiri } from '@/context/MutaurosiriContext';
import { MUTAUROSIRI_STORAGE } from '@/lib/mutaurosiri-utils';
import { Providers } from './helpers';

const setup = () => renderHook(() => useMutaurosiri(), { wrapper: Providers }).result;
type Game = ReturnType<typeof setup>;

const answerRight = (g: Game) => act(() => g.current.submitAnswer(g.current.currentItem!.answer));
const answerWrong = (g: Game) => act(() => g.current.submitAnswer('zzz'));
const next = (g: Game) => act(() => g.current.moveNext());

describe('game rules (unchanged by the redesign)', () => {
  it('scores 12 for a right answer, plus one for each in a row', () => {
    const g = setup();
    act(() => g.current.startPlay('proverbs'));
    answerRight(g);
    expect(g.current.score).toBe(12);
    next(g);
    answerRight(g);
    expect(g.current.score).toBe(12 + 13);
    expect(g.current.streak).toBe(2);
  });

  it('scores 8 after a hint', () => {
    const g = setup();
    act(() => g.current.startPlay('proverbs'));
    act(() => g.current.revealHint());
    answerRight(g);
    expect(g.current.score).toBe(8);
  });

  it('takes a life and the streak for a wrong answer, and stops at zero lives', () => {
    const g = setup();
    act(() => g.current.startPlay('proverbs'));
    answerRight(g);
    next(g);
    for (let i = 0; i < 3; i++) {
      answerWrong(g);
      next(g);
    }
    expect(g.current.lives).toBe(0);
    expect(g.current.streak).toBe(0);
    const { score } = g.current;
    answerRight(g);
    expect(g.current.score).toBe(score);
  });

  it('ignores an empty answer', () => {
    const g = setup();
    act(() => g.current.startPlay('proverbs'));
    act(() => g.current.submitAnswer('   '));
    expect(g.current.feedback).toBeNull();
    expect(g.current.lives).toBe(3);
  });
});

describe('rounds', () => {
  it('records each question once and ends after the last', () => {
    const g = setup();
    act(() => g.current.startPlay('metaphors'));
    answerRight(g);
    next(g);
    answerWrong(g);
    next(g);
    next(g);
    next(g);
    expect(g.current.roundOver).toBe(false);
    next(g);
    expect(g.current.roundOver).toBe(true);
    expect(g.current.round.map(r => r.outcome)).toEqual(['correct', 'missed', 'skipped', 'skipped', 'skipped']);
  });

  it('starts a clean round but keeps the score', () => {
    const g = setup();
    act(() => g.current.startPlay('proverbs'));
    answerRight(g);
    act(() => g.current.startPlay('ideophones'));
    expect(g.current.round).toEqual([]);
    expect(g.current.score).toBe(12);
  });

  it('reset clears everything', () => {
    const g = setup();
    act(() => g.current.startPlay('proverbs'));
    answerWrong(g);
    act(() => g.current.resetGame());
    expect(g.current).toMatchObject({ lives: 3, score: 0, round: [], roundOver: false, history: [] });
  });

  it('carries on after a refresh', () => {
    const first = renderHook(() => useMutaurosiri(), { wrapper: Providers });
    act(() => first.result.current.startPlay('proverbs'));
    answerRight(first.result);
    next(first.result);
    const item = first.result.current.currentItem;
    first.unmount();
    const g = setup();
    expect(g.current).toMatchObject({ appPhase: 'play', index: 1, score: 12, currentItem: item });
    expect(g.current.round).toHaveLength(1);
  });

  it('opens progress saved before the redesign', () => {
    localStorage.setItem(
      MUTAUROSIRI_STORAGE.state,
      JSON.stringify({ category: 'metaphors', index: 0, score: 44, streak: 1, lives: 2, history: [], showHint: false, pool: [], appPhase: 'landing' }),
    );
    const g = setup();
    expect(g.current).toMatchObject({ ready: true, score: 44, lives: 2, category: 'metaphors', round: [], roundOver: false });
    expect(g.current.pool).toHaveLength(5);
  });
});
