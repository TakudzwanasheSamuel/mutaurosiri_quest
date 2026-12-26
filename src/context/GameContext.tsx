"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { useContent } from '@/context/ContentContext';
import { Action, EMPTY_GAME, GameState, Mode, Progress, Round, buildRound, isRight, reduce, restore } from '@/lib/game';
import { MUTAUROSIRI_STORAGE } from '@/lib/mutaurosiri-utils';
import { readJSON, writeJSON } from '@/lib/storage';

interface GameValue {
  /** False until the saved game has been read. */
  ready: boolean;
  progress: Progress;
  round: Round | null;
  start: (genre: MutaurosiriCategory, mode: Mode) => void;
  /** Checks an answer to the current question. */
  answer: (given: string) => void;
  hint: () => void;
  /** Gives up on the question and shows the answer. */
  show: () => void;
  next: () => void;
  leave: () => void;
}

const Ctx = createContext<GameValue | null>(null);

type Load = { type: 'load'; state: GameState };
const reducer = (state: GameState, action: Action | Load) => (action.type === 'load' ? action.state : reduce(state, action));

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { ready: contentReady, content, byId } = useContent();
  const [state, dispatch] = useReducer(reducer, EMPTY_GAME);
  const [ready, setReady] = useState(false);
  const { progress, round } = state;

  useEffect(() => {
    if (!contentReady || ready) return;
    dispatch({ type: 'load', state: restore(readJSON<unknown>(MUTAUROSIRI_STORAGE.game, null), new Set(byId.keys())) });
    setReady(true);
  }, [contentReady, ready, byId]);

  // Saved after every step, so a refresh lands exactly where the learner was, answer included.
  useEffect(() => {
    if (ready) writeJSON(MUTAUROSIRI_STORAGE.game, state);
  }, [ready, state]);

  const start = useCallback(
    (genre: MutaurosiriCategory, mode: Mode) => dispatch({ type: 'start', round: buildRound(genre, content[genre], progress, mode) }),
    [content, progress],
  );

  const answer = useCallback(
    (given: string) => {
      const step = round?.steps[round.at];
      if (step?.type !== 'ask' || !given.trim()) return;
      const item = byId.get(step.question.itemId);
      if (item) dispatch({ type: 'answer', given: given.trim(), right: isRight(step.question, item, given) });
    },
    [round, byId],
  );

  const hint = useCallback(() => dispatch({ type: 'hint' }), []);
  const show = useCallback(() => dispatch({ type: 'show' }), []);
  const next = useCallback(() => dispatch({ type: 'next' }), []);
  const leave = useCallback(() => dispatch({ type: 'leave' }), []);

  const value = useMemo(
    () => ({ ready, progress, round, start, answer, hint, show, next, leave }),
    [ready, progress, round, start, answer, hint, show, next, leave],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
