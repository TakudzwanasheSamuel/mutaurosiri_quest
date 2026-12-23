"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BASE_DATA,
  type MutaurosiriCategory,
  type MutaurosiriDataset,
  type MutaurosiriItem,
} from '@/data/mutaurosiri';
import {
  getRank,
  getTeacherPin,
  isCorrectAnswer,
  loadCustomData,
  mergeDataset,
  MUTAUROSIRI_STORAGE,
  nextItemId,
  saveCustomData,
  setTeacherPin,
  shuffle,
} from '@/lib/mutaurosiri-utils';
import { writeJSON } from '@/lib/storage';
import type { RoundEntry, RoundOutcome } from '@/lib/round';

export type AppPhase = 'landing' | 'play';

export interface HistoryEntry {
  item: string;
  category: MutaurosiriCategory;
  answer: string;
  expected: string;
  correct: boolean;
}

export interface FeedbackState {
  correct: boolean;
  item: MutaurosiriItem;
}

interface PlayPersisted {
  category: MutaurosiriCategory;
  index: number;
  score: number;
  streak: number;
  lives: number;
  history: HistoryEntry[];
  showHint: boolean;
  pool: MutaurosiriItem[];
  appPhase?: AppPhase;
  round?: RoundEntry[];
  roundOver?: boolean;
}

interface MutaurosiriContextValue {
  /** False until saved progress has been read on the client. */
  ready: boolean;
  /** What happened to each question so far this round. */
  round: RoundEntry[];
  /** True once the last question of the round has been passed. */
  roundOver: boolean;
  appPhase: AppPhase;
  merged: MutaurosiriDataset;
  category: MutaurosiriCategory;
  index: number;
  score: number;
  streak: number;
  lives: number;
  history: HistoryEntry[];
  showHint: boolean;
  pool: MutaurosiriItem[];
  feedback: FeedbackState | null;
  currentItem: MutaurosiriItem | null;
  rank: string;
  accuracyPct: number;
  startPlay: (category?: MutaurosiriCategory) => void;
  goHome: () => void;
  switchCategory: (c: MutaurosiriCategory) => void;
  revealHint: () => void;
  submitAnswer: (answer: string) => void;
  clearFeedback: () => void;
  moveNext: () => void;
  resetGame: () => void;
  speak: (text: string) => void;
  addTeacherItem: (fields: TeacherItemFields) => string | null;
  exportTeacherJson: () => void;
  verifyTeacherPin: (pin: string) => boolean;
  changeTeacherPin: (pin: string) => void;
}

export interface TeacherItemFields {
  category: MutaurosiriCategory;
  prompt: string;
  answer: string;
  clue: string;
  english: string;
  explanation: string;
  difficulty: number;
  image: string;
  accept: string;
}

const MutaurosiriContext = createContext<MutaurosiriContextValue | null>(null);

function loadPersisted(): PlayPersisted | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(MUTAUROSIRI_STORAGE.state);
    if (!raw) return null;
    return JSON.parse(raw) as PlayPersisted;
  } catch {
    return null;
  }
}

function savePersisted(p: PlayPersisted): void {
  if (typeof window === 'undefined') return;
  writeJSON(MUTAUROSIRI_STORAGE.state, p);
}

function buildMerged(): MutaurosiriDataset {
  return mergeDataset(BASE_DATA, loadCustomData());
}

export function MutaurosiriProvider({ children }: { children: React.ReactNode }) {
  const [merged, setMerged] = useState<MutaurosiriDataset>(() => mergeDataset(BASE_DATA, {}));
  const [appPhase, setAppPhase] = useState<AppPhase>('landing');
  const [category, setCategory] = useState<MutaurosiriCategory>('proverbs');
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [pool, setPool] = useState<MutaurosiriItem[]>(() =>
    shuffle([...BASE_DATA.proverbs]),
  );
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [round, setRound] = useState<RoundEntry[]>([]);
  const [roundOver, setRoundOver] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  const refreshMerged = useCallback(() => {
    setMerged(buildMerged());
  }, []);

  useEffect(() => {
    refreshMerged();
    const saved = loadPersisted();
    const m = buildMerged();
    setMerged(m);
    if (saved) {
      setCategory(saved.category);
      setIndex(saved.index);
      setScore(saved.score);
      setStreak(saved.streak);
      setLives(saved.lives);
      setHistory(saved.history || []);
      setShowHint(saved.showHint);
      setRound(saved.round ?? []);
      setRoundOver(saved.roundOver ?? false);
      if (saved.appPhase === 'play') setAppPhase('play');
      const cat = saved.category;
      const list = saved.pool?.length
        ? saved.pool
        : shuffle([...m[cat]]);
      setPool(list);
    } else {
      setPool(shuffle([...m.proverbs]));
    }
    setHasHydrated(true);
  }, [refreshMerged]);

  useEffect(() => {
    if (!hasHydrated) return;
    savePersisted({
      category,
      index,
      score,
      streak,
      lives,
      history,
      showHint,
      pool,
      appPhase,
      round,
      roundOver,
    });
  }, [
    hasHydrated,
    category,
    index,
    score,
    streak,
    lives,
    history,
    showHint,
    pool,
    appPhase,
    round,
    roundOver,
  ]);

  const currentItem = pool[index] ?? null;

  const accuracyPct = useMemo(() => {
    if (!history.length) return 0;
    return Math.round(
      (history.filter((h) => h.correct).length / history.length) * 100,
    );
  }, [history]);

  const rank = useMemo(() => getRank(score), [score]);

  const clearRound = useCallback(() => {
    setRound([]);
    setRoundOver(false);
  }, []);

  const recordOutcome = useCallback((itemId: number, outcome: RoundOutcome) => {
    setRound((r) => (r.some((e) => e.itemId === itemId) ? r : [...r, { itemId, outcome }]));
  }, []);

  const startPlay = useCallback(
    (cat?: MutaurosiriCategory) => {
      refreshMerged();
      const m = buildMerged();
      setMerged(m);
      const c = cat ?? category;
      setCategory(c);
      setPool(shuffle([...m[c]]));
      setIndex(0);
      setFeedback(null);
      setShowHint(false);
      clearRound();
      setAppPhase('play');
    },
    [category, clearRound, refreshMerged],
  );

  const goHome = useCallback(() => {
    setAppPhase('landing');
    setFeedback(null);
  }, []);

  const switchCategory = useCallback((c: MutaurosiriCategory) => {
    const m = buildMerged();
    setMerged(m);
    setCategory(c);
    setPool(shuffle([...m[c]]));
    setIndex(0);
    setShowHint(false);
    setFeedback(null);
    clearRound();
  }, [clearRound]);

  const revealHint = useCallback(() => {
    setShowHint(true);
  }, []);

  const clearFeedback = useCallback(() => setFeedback(null), []);

  const moveNext = useCallback(() => {
    const item = pool[index];
    if (item) recordOutcome(item.id, 'skipped');
    setFeedback(null);
    setShowHint(false);
    if (index < pool.length - 1) setIndex((i) => i + 1);
    else setRoundOver(true);
  }, [index, pool, recordOutcome]);

  const resetGame = useCallback(() => {
    const m = buildMerged();
    setMerged(m);
    setScore(0);
    setStreak(0);
    setLives(3);
    setHistory([]);
    setShowHint(false);
    setFeedback(null);
    setPool(shuffle([...m[category]]));
    setIndex(0);
    clearRound();
  }, [category, clearRound]);

  const submitAnswer = useCallback(
    (answer: string) => {
      const item = pool[index];
      if (!item || lives === 0) return;
      const trimmed = answer.trim();
      if (!trimmed) return;

      const ok = isCorrectAnswer(trimmed, item);
      if (ok) {
        const bonus = showHint ? 8 : 12;
        setScore((s) => s + bonus + Math.min(streak, 5));
        setStreak((st) => st + 1);
      } else {
        setLives((l) => Math.max(0, l - 1));
        setStreak(0);
      }

      setHistory((h) => {
        const next: HistoryEntry = {
          item: item.prompt,
          category,
          answer: trimmed,
          expected: item.answer,
          correct: ok,
        };
        return [next, ...h].slice(0, 8);
      });
      recordOutcome(item.id, ok ? 'correct' : 'missed');
      setFeedback({ correct: ok, item });
    },
    [category, index, lives, pool, recordOutcome, showHint, streak],
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis?.addEventListener) return;
    const fn = () => {};
    window.speechSynthesis.addEventListener('voiceschanged', fn);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', fn);
  }, []);

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'sn-ZW';
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /sn|shona|zw/i.test(`${v.lang} ${v.name}`)) ||
      voices.find((v) => /en-ZW|en-ZA|en-GB/i.test(v.lang)) ||
      voices[0];
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const addTeacherItem = useCallback((fields: TeacherItemFields): string | null => {
    const {
      category: cat,
      prompt,
      answer,
      clue,
      english,
      explanation,
      difficulty,
      image,
      accept: acceptRaw,
    } = fields;
    if (!prompt || !answer || !clue || !english || !explanation || !image.trim()) {
      return 'Please complete all required fields, including the image path.';
    }
    const custom = loadCustomData();
    const mergedNow = mergeDataset(BASE_DATA, custom);
    const id = nextItemId(mergedNow);
    const accept = acceptRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const newItem: MutaurosiriItem = {
      id,
      prompt,
      answer,
      clue,
      english,
      explanation,
      difficulty: Number(difficulty) || 1,
      image: image.trim(),
      ...(accept.length ? { accept } : {}),
    };
    if (!Array.isArray(custom[cat])) custom[cat] = [];
    custom[cat]!.push(newItem);
    saveCustomData(custom);
    refreshMerged();
    setMerged(buildMerged());
    setPool((p) => {
      const m = buildMerged();
      if (cat === category) return shuffle([...m[category]]);
      return p;
    });
    return null;
  }, [category, refreshMerged]);

  const exportTeacherJson = useCallback(() => {
    const data = loadCustomData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mutaurosiri_teacher_content.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }, []);

  const verifyTeacherPin = useCallback((pin: string) => pin.trim() === getTeacherPin(), []);

  const changeTeacherPin = useCallback((pin: string) => {
    setTeacherPin(pin.trim());
  }, []);

  const value = useMemo<MutaurosiriContextValue>(
    () => ({
      ready: hasHydrated,
      round,
      roundOver,
      appPhase,
      merged,
      category,
      index,
      score,
      streak,
      lives,
      history,
      showHint,
      pool,
      feedback,
      currentItem,
      rank,
      accuracyPct,
      startPlay,
      goHome,
      switchCategory,
      revealHint,
      submitAnswer,
      clearFeedback,
      moveNext,
      resetGame,
      speak,
      addTeacherItem,
      exportTeacherJson,
      verifyTeacherPin,
      changeTeacherPin,
    }),
    [
      hasHydrated,
      round,
      roundOver,
      appPhase,
      merged,
      category,
      index,
      score,
      streak,
      lives,
      history,
      showHint,
      pool,
      feedback,
      currentItem,
      rank,
      accuracyPct,
      startPlay,
      goHome,
      switchCategory,
      revealHint,
      submitAnswer,
      clearFeedback,
      moveNext,
      resetGame,
      speak,
      addTeacherItem,
      exportTeacherJson,
      verifyTeacherPin,
      changeTeacherPin,
    ],
  );

  return (
    <MutaurosiriContext.Provider value={value}>{children}</MutaurosiriContext.Provider>
  );
}

export function useMutaurosiri() {
  const ctx = useContext(MutaurosiriContext);
  if (!ctx) throw new Error('useMutaurosiri must be used within MutaurosiriProvider');
  return ctx;
}
