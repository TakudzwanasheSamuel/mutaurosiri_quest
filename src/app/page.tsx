"use client";

import {
  useMutaurosiri,
  type HistoryEntry,
} from '@/context/MutaurosiriContext';
import { useAudioManager } from '@/context/AudioContext';
import {
  CATEGORY_META,
  type MutaurosiriCategory,
} from '@/data/mutaurosiri';
import { itemImageSrc } from '@/lib/mutaurosiri-utils';
import { getItemClueIcon } from '@/lib/mutaurosiri-item-icons';
import { cn } from '@/lib/utils';
import { CategoryIcon } from '@/components/mutaurosiri/category-icon';
import { IconRound } from '@/components/mutaurosiri/icon-round';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Check,
  CircleCheck,
  CircleX,
  GraduationCap,
  Heart,
  LibraryBig,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

const CATEGORIES: MutaurosiriCategory[] = ['proverbs', 'metaphors', 'ideophones'];

const LOGO_SRC = '/mutauro_siri_logo.png';

function LivesIcons({ lives }: { lives: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5" aria-label={`${lives} lives remaining`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn(
            'inline-flex h-8 w-8 items-center justify-center rounded-full ring-[2.5px]',
            i < lives
              ? 'bg-gradient-to-br from-red-900/65 to-red-950/90 ring-red-400/55 text-red-400 shadow-md shadow-black/35'
              : 'bg-white/[0.06] ring-white/12 text-white/18',
          )}
        >
          <Heart
            className={cn('h-4 w-4', i < lives && 'fill-current')}
            strokeWidth={2.75}
            aria-hidden
          />
        </span>
      ))}
    </div>
  );
}

function LandingScreen() {
  const { startPlay, score, rank } = useMutaurosiri();
  const { playClick } = useAudioManager();
  const [pick, setPick] = useState<MutaurosiriCategory>('proverbs');

  return (
    <div
      className="flex-1 flex flex-col items-center justify-start min-h-0 w-full overflow-y-auto overflow-x-hidden overscroll-y-contain px-4 pb-10"
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top, 0px))',
        paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-4xl mx-auto pt-2 sm:pt-6"
      >
        <div className="mb-5 flex justify-center">
          <div
            className="inline-flex items-center gap-3 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.22em] leading-normal"
            style={{
              background: 'rgba(180, 120, 60, 0.12)',
              border: '1px solid rgba(200, 160, 90, 0.35)',
              color: 'rgb(220, 180, 120)',
            }}
          >
            <IconRound icon={LibraryBig} size="sm" />
            <span>Heritage-based curriculum · Oral literature</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-center gap-6 sm:gap-8 md:gap-10 mb-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.08 }}
            className="relative shrink-0 w-[min(100%,200px)] aspect-square max-w-[220px] sm:w-44 sm:max-w-none md:w-52 rounded-[1.75rem] overflow-hidden ring-[3px] ring-amber-400/55 shadow-[0_12px_48px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.08)] bg-gradient-to-br from-amber-900/35 via-amber-950/50 to-black/60 p-3 sm:p-4"
          >
            <Image
              src={LOGO_SRC}
              alt="Mutaurosiri Quest logo"
              width={512}
              height={512}
              className="object-contain w-full h-full drop-shadow-lg"
              priority
              sizes="(max-width: 640px) 200px, 208px"
            />
          </motion.div>

          <div className="min-w-0 flex-1 text-center sm:text-left max-w-xl sm:max-w-none">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-headline text-white leading-[1.12] mb-4">
              Mutaurosiri{' '}
              <span className="italic" style={{ color: 'rgb(220, 180, 120)' }}>
                Quest
              </span>
            </h2>
            <p className="text-base sm:text-lg text-white/55 mb-3 leading-relaxed">
              Learn Shona <strong className="text-white/80">proverbs</strong>,{' '}
              <strong className="text-white/80">metaphors</strong>, and{' '}
              <strong className="text-white/80">ideophones</strong> with bilingual
              support and illustrated clues — safeguarding intangible cultural
              heritage in digital spaces.
            </p>
            <p className="text-sm sm:text-base text-white/40 leading-relaxed">
              Images and English cues help bridge recall when homework touches
              these oral art forms, aligned with school-based heritage projects.
            </p>
          </div>
        </div>

        {score > 0 && (
          <div className="mb-8 flex justify-center sm:justify-start">
          <div
            className="inline-flex flex-col items-center gap-0.5 px-5 py-3 rounded-2xl"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.10)',
            }}
          >
            <span
              className="text-[9px] uppercase tracking-[0.2em] font-bold"
              style={{ color: 'rgba(220, 180, 120, 0.7)' }}
            >
              Your progress
            </span>
            <span className="text-xl font-headline text-white">
              {score} pts · {rank}
            </span>
          </div>
          </div>
        )}
      </motion.div>

      <p className="text-xs text-white/45 mb-3 w-full max-w-lg text-center">
        Choose a genre to begin
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-3xl mb-8">
        {CATEGORIES.map((id, i) => {
          const meta = CATEGORY_META[id];
          const selected = pick === id;
          return (
            <motion.button
              key={id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.06 }}
              onClick={() => {
                playClick();
                setPick(id);
              }}
              className="relative text-left rounded-2xl p-5 transition-all duration-300 group overflow-hidden"
              style={{
                background: selected
                  ? 'rgba(180, 120, 60, 0.14)'
                  : 'rgba(255,255,255,0.06)',
                border: selected
                  ? '2px solid rgba(220, 180, 120, 0.45)'
                  : '2px solid rgba(255,255,255,0.08)',
              }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(200, 160, 90, 0.1), transparent 70%)',
                }}
              />
              <div className="relative z-10 flex flex-col gap-3">
                <CategoryIcon category={id} size="lg" />
                <h3 className="text-lg font-headline text-white leading-tight">{meta.label}</h3>
              </div>
              {selected && (
                <div className="absolute top-3 right-3">
                  <IconRound
                    icon={Check}
                    size="sm"
                    className="from-emerald-800/50 via-emerald-700/30 to-emerald-950/70 ring-emerald-400/55 text-emerald-100"
                  />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      <motion.button
        type="button"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        onClick={() => {
          playClick();
          startPlay(pick);
        }}
        className="group relative w-full max-w-md py-4 rounded-2xl text-lg sm:text-xl font-black tracking-wide transition-all duration-200 active:scale-[0.98]"
        style={{
          background:
            'linear-gradient(135deg, rgba(200, 150, 80, 0.95), rgba(160, 110, 50, 0.92))',
          color: '#111',
          boxShadow:
            '0 8px 28px rgba(120, 80, 40, 0.35), 0 2px 8px rgba(0,0,0,0.2)',
          border: '2px solid rgba(220, 180, 120, 0.5)',
        }}
      >
        <span className="relative z-10 flex items-center justify-center gap-3">
          <IconRound icon={BookOpen} size="md" className="from-amber-100/40 to-amber-900/50 ring-amber-300/50 text-amber-950" />
          Start learning
        </span>
      </motion.button>

      <Link
        href="/teacher"
        className="mt-6 inline-flex items-center gap-2 text-sm text-white/45 hover:text-white/80 transition-colors"
      >
        <IconRound icon={GraduationCap} size="sm" />
        <span className="underline underline-offset-4">Teacher / admin panel</span>
      </Link>
    </div>
  );
}

function PlayScreen() {
  const {
    category,
    switchCategory,
    index,
    pool,
    score,
    streak,
    lives,
    rank,
    history,
    showHint,
    revealHint,
    currentItem,
    feedback,
    submitAnswer,
    moveNext,
    resetGame,
    speak,
    goHome,
    accuracyPct,
  } = useMutaurosiri();
  const { playClick, playMatch, playMismatch, startGameLoop, stopGameLoop } =
    useAudioManager();
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    startGameLoop();
    return () => stopGameLoop();
  }, [startGameLoop, stopGameLoop]);

  useEffect(() => {
    if (!feedback) return;
    if (feedback.correct) playMatch();
    else playMismatch();
  }, [feedback, playMatch, playMismatch]);

  const awaitingNext = feedback !== null;

  const onSubmit = useCallback(() => {
    if (awaitingNext) return;
    playClick();
    submitAnswer(answer);
    setAnswer('');
  }, [answer, awaitingNext, playClick, submitAnswer]);

  const clueText = showHint
    ? currentItem?.clue ?? ''
    : 'Use a clue to visualise the expression and unlock recall.';

  const progressPct =
    pool.length > 0 ? ((index + 1) / pool.length) * 100 : 0;

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full max-w-[1200px] mx-auto px-3 py-2 gap-3 overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
        {(
          [
            ['Score', String(score)] as const,
            ['Streak', String(streak)] as const,
            ['Lives', 'lives'] as const,
            ['Accuracy', `${accuracyPct}%`] as const,
          ] as const
        ).map(([label, val]) => (
          <div key={label} className="glass-panel py-2 px-3 text-center">
            <div className="text-[10px] text-white/55 uppercase tracking-wide">
              {label}
            </div>
            {label === 'Lives' ? (
              <div className="flex justify-center pt-1">
                <LivesIcons lives={lives} />
              </div>
            ) : (
              <div className="text-sm font-bold text-white">{val}</div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 shrink-0 items-center">
        {CATEGORIES.map((id) => {
          const meta = CATEGORY_META[id];
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                playClick();
                switchCategory(id);
                setAnswer('');
              }}
              className="inline-flex items-center gap-2 rounded-full pl-2 pr-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                background: active
                  ? 'rgba(220, 180, 120, 0.25)'
                  : 'rgba(255,255,255,0.08)',
                border: active
                  ? '1px solid rgba(220, 180, 120, 0.5)'
                  : '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
              }}
            >
              <CategoryIcon category={id} size="sm" />
              {meta.short}
            </button>
          );
        })}
        <span className="ml-auto inline-flex items-center gap-2 text-xs text-amber-100/90">
          <IconRound icon={Award} size="sm" />
          {rank}
        </span>
      </div>

      <div className="glass-panel shrink-0 py-2 px-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-white/60">Progress</span>
          <span className="text-white/80">
            {pool.length ? index + 1 : 0} / {pool.length}
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, rgb(180,130,70), rgb(220,180,120))',
            }}
          />
        </div>
      </div>

      {lives === 0 && (
        <div
          className="shrink-0 rounded-xl px-4 py-3 text-sm"
          style={{
            background: 'rgba(180, 60, 60, 0.15)',
            border: '1px solid rgba(255, 120, 120, 0.35)',
            color: 'rgb(255, 200, 200)',
          }}
        >
          <strong>Challenge paused.</strong> You have used all your lives. Reset
          to continue.
        </div>
      )}

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-3 overflow-hidden">
        <div className="glass-panel flex flex-col min-h-0 overflow-y-auto p-4">
          {currentItem ? (
            <>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-[10px] uppercase tracking-wider text-white/45">
                  Level {currentItem.difficulty ?? 1}
                </span>
              </div>
              <div className="text-xs text-white/50 mb-1">Prompt</div>
              <p className="text-lg sm:text-xl font-headline text-white mb-4">
                {currentItem.prompt}
              </p>
              <div
                className="rounded-xl p-3 mb-4 text-sm"
                style={{
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div className="flex gap-3 items-start">
                  <IconRound icon={getItemClueIcon(currentItem.id)} size="lg" className="shrink-0" />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <strong className="text-white/80">Clue</strong>
                    <p className="mt-2 text-white/70 leading-relaxed">{clueText}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  type="button"
                  className="game-btn text-sm"
                  onClick={() => {
                    playClick();
                    revealHint();
                  }}
                >
                  Show hint
                </button>
                <button
                  type="button"
                  className="game-btn text-sm"
                  onClick={() => {
                    playClick();
                    speak(currentItem.prompt);
                  }}
                >
                  Speak prompt
                </button>
                <button
                  type="button"
                  className="game-btn text-sm"
                  onClick={() => {
                    playClick();
                    speak(currentItem.answer);
                  }}
                >
                  Speak answer
                </button>
              </div>

              <label className="sr-only" htmlFor="answer-input">
                Type the missing phrase or meaning
              </label>
              <input
                id="answer-input"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSubmit();
                }}
                disabled={lives === 0 || awaitingNext}
                placeholder="Type the missing phrase or meaning"
                className="w-full rounded-xl px-4 py-3 bg-white/5 border border-white/15 text-white placeholder:text-white/35 mb-4"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="game-btn game-btn-primary text-sm"
                  disabled={lives === 0 || awaitingNext}
                  onClick={onSubmit}
                >
                  Submit answer
                </button>
                <button
                  type="button"
                  className="game-btn text-sm"
                  onClick={() => {
                    playClick();
                    moveNext();
                    setAnswer('');
                  }}
                >
                  Skip
                </button>
                <button
                  type="button"
                  className="game-btn text-sm"
                  onClick={() => {
                    playClick();
                    resetGame();
                    setAnswer('');
                  }}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className="game-btn text-sm ml-auto"
                  onClick={() => {
                    playClick();
                    goHome();
                  }}
                >
                  Home
                </button>
              </div>

              {feedback && (
                <div
                  className="mt-4 rounded-xl p-4 text-sm"
                  style={{
                    background: feedback.correct
                      ? 'rgba(60, 140, 80, 0.15)'
                      : 'rgba(160, 80, 60, 0.15)',
                    border: `1px solid ${
                      feedback.correct
                        ? 'rgba(120, 200, 140, 0.35)'
                        : 'rgba(255, 160, 120, 0.35)'
                    }`,
                  }}
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-center gap-3 mb-1">
                    <IconRound
                      icon={feedback.correct ? CircleCheck : CircleX}
                      size="md"
                      className={
                        feedback.correct
                          ? 'from-emerald-800/45 ring-emerald-400/50 text-emerald-100'
                          : 'from-orange-950/50 ring-orange-400/45 text-orange-100'
                      }
                    />
                    <strong
                      className={
                        feedback.correct ? 'text-green-300' : 'text-orange-200'
                      }
                    >
                      {feedback.correct ? 'Correct!' : 'Not quite.'}
                    </strong>
                  </div>
                  <div className="mt-2 text-white/85">
                    <div>
                      <strong>Expected:</strong> {feedback.item.answer}
                    </div>
                    <div className="mt-1">
                      <strong>English:</strong> {feedback.item.english}
                    </div>
                    <div className="mt-1">
                      <strong>Explanation:</strong>{' '}
                      {feedback.item.explanation}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="game-btn game-btn-primary mt-3 text-sm"
                    onClick={() => {
                      playClick();
                      moveNext();
                    }}
                  >
                    Next challenge
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-white/50">No items in this category.</p>
          )}

          <div className="lg:hidden mt-6 border-t border-white/10 pt-4">
            <h3 className="text-sm font-bold text-white mb-2">Recent attempts</h3>
            <HistoryList history={history} />
          </div>
        </div>

        <div className="hidden lg:flex flex-col gap-3 min-h-0">
          <div className="glass-panel flex-1 min-h-0 flex flex-col overflow-hidden p-3">
            <h3 className="text-sm font-bold text-white mb-2 shrink-0">
              Illustrated clue
            </h3>
            <div className="flex-1 min-h-0 flex items-center justify-center rounded-xl bg-black/20 p-4">
              {currentItem && (
                <img
                  src={itemImageSrc(currentItem.image)}
                  alt=""
                  className="max-h-[220px] w-auto max-w-full object-contain"
                />
              )}
            </div>
          </div>
          <div className="glass-panel flex-1 min-h-0 flex flex-col overflow-hidden p-3">
            <h3 className="text-sm font-bold text-white mb-2 shrink-0">
              Recent attempts
            </h3>
            <div className="flex-1 min-h-0 overflow-y-auto">
              <HistoryList history={history} />
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden shrink-0 glass-panel p-3">
        <h3 className="text-xs font-bold text-white/80 mb-2">Clue image</h3>
        <div className="flex justify-center rounded-xl bg-black/20 p-3">
          {currentItem && (
            <img
              src={itemImageSrc(currentItem.image)}
              alt=""
              className="max-h-[180px] w-auto object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
}

function HistoryList({ history }: { history: HistoryEntry[] }) {
  if (!history.length) {
    return (
      <p className="text-xs text-white/40">Your recent answers will appear here.</p>
    );
  }
  return (
    <ul className="space-y-3">
      {history.map((h, i) => (
        <li
          key={i}
          className="rounded-lg p-2 text-xs"
          style={{ background: 'rgba(0,0,0,0.15)' }}
        >
          <div className="text-white/45">{CATEGORY_META[h.category].label}</div>
          <div className="font-semibold text-white my-1">{h.item}</div>
          <div className="text-white/55">Your answer: {h.answer}</div>
          <div className="mt-2 inline-flex items-center gap-2">
            <IconRound
              icon={h.correct ? CircleCheck : CircleX}
              size="sm"
              className={
                h.correct
                  ? 'from-emerald-900/50 ring-emerald-400/40 text-emerald-200'
                  : 'from-orange-950/60 ring-orange-400/35 text-orange-100'
              }
            />
            <span className={`text-[10px] font-bold uppercase tracking-wide ${h.correct ? 'text-green-300' : 'text-orange-200'}`}>
              {h.correct ? 'Correct' : 'Try again'}
            </span>
          </div>
          {!h.correct && (
            <div className="mt-1 text-white/60">
              <strong>Expected:</strong> {h.expected}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const { appPhase } = useMutaurosiri();
  if (appPhase === 'landing') return <LandingScreen />;
  return <PlayScreen />;
}
