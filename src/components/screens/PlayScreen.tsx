"use client";

import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAudioManager } from '@/context/AudioContext';
import { useMutaurosiri } from '@/context/MutaurosiriContext';
import { Button, Icon, IconButton, Lives, ProgressBar, Sheet, SoundButton, Txt } from '@/components/kit';
import { AnswerForm } from '@/components/play/AnswerForm';
import { Prompt } from '@/components/play/Prompt';
import { firstHalf } from '@/lib/performance';
import s from './PlayScreen.module.css';

export function PlayScreen({ onLeave }: Readonly<{ onLeave: () => void }>) {
  const { say } = useApp();
  const game = useMutaurosiri();
  const { category, index, pool, lives, score, streak, showHint, currentItem, feedback } = game;
  const { playMatch, playMismatch, startGameLoop, stopGameLoop } = useAudioManager();
  const [leaving, setLeaving] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startGameLoop();
    return stopGameLoop;
  }, [startGameLoop, stopGameLoop]);

  useEffect(() => {
    if (!feedback) {
      window.scrollTo(0, 0);
      return;
    }
    if (feedback.correct) playMatch();
    else playMismatch();
    feedbackRef.current?.focus({ preventScroll: true });
  }, [feedback, playMatch, playMismatch]);

  const last = index >= pool.length - 1 || lives === 0;

  return (
    <div className={s.screen} data-genre={category}>
      <header className={s.top}>
        <div className={s.bar}>
          <IconButton icon="close" label={say('leave')} onClick={() => setLeaving(true)} />
          <div className={s.progress}>
            <span>{say('progress', { n: pool.length ? index + 1 : 0, total: pool.length })}</span>
            <ProgressBar value={index + (feedback ? 1 : 0)} max={pool.length} />
          </div>
          <SoundButton />
        </div>
        <div className={s.stats}>
          <Lives count={lives} />
          {streak > 1 && (
            <span className={s.stat} data-kind="streak">
              <Icon name="flame" size={22} />
              {say('streak', { n: streak })}
            </span>
          )}
          <span className={s.stat} data-kind="score" aria-live="polite">
            <Icon name="star" size={22} />
            {score}
            <span className="sr-only">{say('score')}</span>
          </span>
        </div>
      </header>

      {!currentItem ? (
        <p className={s.empty}>
          <Txt k="noItems" />
        </p>
      ) : (
        <main className={s.main}>
          {/* Keyed so a new question starts face up, with an empty answer. */}
          <Prompt
            key={`${currentItem.id}-${index}`}
            genre={category}
            item={currentItem}
            state={feedback ? (feedback.correct ? 'correct' : 'missed') : 'open'}
            answerSlot={<AnswerForm genre={category} onAnswer={game.submitAnswer} />}
          />

          {!feedback && (
            <>
              {showHint && (
                <p className={s.hint} role="status">
                  <Icon name="bulb" size={26} />
                  <span lang="en">{currentItem.clue}</span>
                </p>
              )}
              <div className={s.tools}>
                <Button variant="secondary" icon="soundOn" onClick={() => game.speak(firstHalf(currentItem.prompt))}>
                  <Txt k="listen" />
                </Button>
                <Button variant="secondary" icon="bulb" onClick={game.revealHint} disabled={showHint}>
                  <Txt k="hint" />
                </Button>
                <Button variant="secondary" icon="skip" onClick={game.moveNext}>
                  <Txt k="skip" />
                </Button>
              </div>
            </>
          )}

          {feedback && (
            <div className={s.feedback} data-correct={feedback.correct} ref={feedbackRef} tabIndex={-1} role="status">
              <h2 className={s.verdict}>
                <Icon name={feedback.correct ? 'check' : 'info'} size={28} />
                <Txt k={feedback.correct ? 'correct' : 'notQuite'} />
              </h2>
              {category === 'ideophones' && <p className={s.answer}>{feedback.item.answer}</p>}
              <p className={s.english} lang="en">
                {feedback.item.english}
              </p>
              <p lang="en">{feedback.item.explanation}</p>
              {!feedback.correct && game.history[0] && (
                <p className={s.wrote}>
                  <Txt k="youWrote" vars={{ a: game.history[0].answer }} />
                </p>
              )}
              <div className={s.actions}>
                <Button block onClick={game.moveNext}>
                  <Txt k={last ? 'seeResults' : 'next'} inline />
                </Button>
                <Button
                  variant="secondary"
                  icon="soundOn"
                  block
                  onClick={() =>
                    game.speak(category === 'proverbs' ? `${firstHalf(feedback.item.prompt)} ${feedback.item.answer}` : feedback.item.answer)
                  }
                >
                  <Txt k="listenAnswer" inline />
                </Button>
              </div>
            </div>
          )}
        </main>
      )}

      <Sheet open={leaving} onClose={() => setLeaving(false)} labelledBy="leave-title">
        <div className={s.confirm}>
          <h2 id="leave-title">
            <Txt k="leaveTitle" />
          </h2>
          <p>
            <Txt k="leaveBody" />
          </p>
          <Button block data-autofocus onClick={() => setLeaving(false)}>
            <Txt k="stay" inline />
          </Button>
          <Button block variant="secondary" onClick={onLeave}>
            <Txt k="leave" inline />
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
