"use client";

import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAudioManager } from '@/context/AudioContext';
import { useContent } from '@/context/ContentContext';
import { useGame } from '@/context/GameContext';
import type { MutaurosiriItem } from '@/data/mutaurosiri';
import { Button, Icon, IconButton, ProgressBar, Sheet, SoundButton, Txt } from '@/components/kit';
import { UncheckedNote } from '@/components/content/UncheckedNote';
import { ItemPicture } from '@/components/content/ItemPicture';
import { AnswerForm } from '@/components/play/AnswerForm';
import { Choices } from '@/components/play/Choices';
import { MeetCard } from '@/components/play/MeetCard';
import { Prompt } from '@/components/play/Prompt';
import { TileBuilder } from '@/components/play/TileBuilder';
import { LITERAL, Question, Round } from '@/lib/game';
import { firstHalf } from '@/lib/performance';
import { asChoice, fullSaying } from '@/lib/saying';
import { speak } from '@/lib/speech';
import s from './PlayScreen.module.css';

export function PlayScreen({ round, onLeave }: Readonly<{ round: Round; onLeave: () => void }>) {
  const { say } = useApp();
  const { byId } = useContent();
  const { next } = useGame();
  const { startGameLoop, stopGameLoop } = useAudioManager();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    startGameLoop();
    return stopGameLoop;
  }, [startGameLoop, stopGameLoop]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [round.at]);

  const step = round.steps[round.at];
  const item = byId.get(step.type === 'meet' ? step.itemId : step.question.itemId);

  return (
    <div className={s.screen} data-genre={round.genre}>
      <header className={s.top}>
        <IconButton icon="close" label={say('leave')} onClick={() => setLeaving(true)} />
        <div className={s.progress}>
          <span>{say('progress', { n: round.at + 1, total: round.steps.length })}</span>
          <ProgressBar value={round.at + (round.outcome ? 1 : 0)} max={round.steps.length} />
        </div>
        <SoundButton />
      </header>

      <main className={s.main}>
        {item &&
          (step.type === 'meet' ? (
            <MeetCard key={round.at} genre={round.genre} item={item} onNext={next} />
          ) : (
            <Ask key={round.at} round={round} question={step.question} item={item} />
          ))}
      </main>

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

function Ask({ round, question, item }: Readonly<{ round: Round; question: Question; item: MutaurosiriItem }>) {
  const { hint, show, next } = useGame();
  const { playMatch, playMismatch } = useAudioManager();
  const feedbackRef = useRef<HTMLDivElement>(null);
  const { genre, outcome, wrong } = round;
  const tries = wrong.length;
  const mounted = useRef({ outcome, tries });

  // Sounds and focus follow what the learner just did, not what a refresh brought back.
  useEffect(() => {
    if (outcome === mounted.current.outcome && tries === mounted.current.tries) return;
    mounted.current = { outcome, tries };
    if (outcome && outcome !== 'shown') playMatch();
    else playMismatch();
    if (outcome) feedbackRef.current?.focus({ preventScroll: true });
  }, [outcome, tries, playMatch, playMismatch]);

  const last = round.at >= round.steps.length - 1;
  const full = fullSaying(genre, item);

  return (
    <>
      {question.again && !outcome && (
        <p className={s.again}>
          <Txt k="practice" inline />
        </p>
      )}
      <Prompt
        genre={genre}
        item={item}
        kind={question.kind}
        state={!outcome ? 'open' : outcome === 'shown' ? 'missed' : 'correct'}
        answerSlot={<AnswerSlot round={round} question={question} item={item} />}
      />

      {!outcome && (
        <>
          {tries > 0 && (
            <p className={s.notice} role="status">
              <Icon name="restart" size={26} />
              <Txt k="tryAgain" />
            </p>
          )}
          {round.hint && (
            <p className={s.hint} role="status">
              <Icon name="bulb" size={26} />
              <span lang="en">{item.clue}</span>
            </p>
          )}
          <div className={s.tools}>
            {question.kind !== 'word' && (
              <Button variant="secondary" icon="soundOn" onClick={() => speak(firstHalf(item.prompt))}>
                <Txt k="listen" />
              </Button>
            )}
            <Button variant="secondary" icon="bulb" onClick={hint} disabled={round.hint}>
              <Txt k="hint" />
            </Button>
            <Button variant="secondary" icon="skip" onClick={show}>
              <Txt k="showMe" />
            </Button>
          </div>
        </>
      )}

      {outcome && (
        <div className={s.feedback} data-correct={outcome !== 'shown'} ref={feedbackRef} tabIndex={-1} role="status">
          <h2 className={s.verdict}>
            <Icon name={outcome === 'shown' ? 'info' : 'check'} size={28} />
            <Txt k={outcome === 'first' ? 'correct' : outcome === 'helped' ? 'helped' : 'answerIs'} />
          </h2>
          {outcome === 'first' && !question.again && (
            <p className={s.star}>
              <Icon name="star" size={26} />
              <Txt k="starEarned" inline />
            </p>
          )}
          {genre === 'ideophones' && <p className={s.answer}>{item.answer}</p>}
          <p className={s.english} lang="en">
            {item.english}
          </p>
          <p lang="en">{item.explanation}</p>
          <UncheckedNote item={item} />
          <div className={s.actions}>
            <Button block onClick={next}>
              <Txt k={last ? 'seeResults' : 'next'} inline />
            </Button>
            <Button variant="secondary" icon="soundOn" block onClick={() => speak(full)}>
              <Txt k="listen" inline />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

/** The right way to answer for this kind of question. */
function AnswerSlot({ round, question, item }: Readonly<{ round: Round; question: Question; item: MutaurosiriItem }>) {
  const { answer } = useGame();
  const { byId } = useContent();
  const { kind, tiles, options = [] } = question;

  if (kind === 'tiles' && tiles) return <TileBuilder tiles={tiles} answer={item.answer} onAnswer={answer} />;
  if (kind === 'type') return <AnswerForm genre={round.genre} onAnswer={answer} />;

  const label = (id: string) => {
    if (id === LITERAL) return asChoice(item.english);
    const option = byId.get(Number(id));
    if (!option) return null;
    if (kind === 'picture') return <ItemPicture item={option} alt={option.english} />;
    return kind === 'word' ? <span lang="sn">{option.prompt}</span> : option.answer;
  };
  return (
    <Choices
      ask={kind === 'meaning' ? 'ask.metaphors' : kind === 'picture' ? 'ask.picture' : 'ask.word'}
      layout={kind === 'meaning' ? 'list' : 'grid'}
      choices={options.map(id => ({ id, label: label(id) }))}
      wrong={round.wrong}
      onAnswer={answer}
    />
  );
}
