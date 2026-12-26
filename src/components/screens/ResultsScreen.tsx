"use client";

import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useMutaurosiri } from '@/context/MutaurosiriContext';
import { Button, Icon, IconButton, IconName, SoundButton, Stars, Txt } from '@/components/kit';
import { ItemPicture } from '@/components/content/ItemPicture';
import { firstHalf } from '@/lib/performance';
import { RoundOutcome, starsForRound } from '@/lib/round';
import s from './ResultsScreen.module.css';

const OUTCOME_ICON: Record<RoundOutcome, IconName> = { correct: 'check', missed: 'close', skipped: 'skip' };

export function ResultsScreen({ onHome }: Readonly<{ onHome: () => void }>) {
  const { say } = useApp();
  const { category, pool, round, lives, score, rank, startPlay, resetGame } = useMutaurosiri();
  // The last question may have been scrolled; results always open at the top.
  // Braces matter: scrollTo returns a promise in newer browsers, and React would treat it as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const outOfLives = lives === 0;
  const stars = starsForRound(round, pool.length);
  const correct = round.filter(r => r.outcome === 'correct').length;

  return (
    <div className={s.screen} data-genre={category}>
      <header className={s.top}>
        <IconButton icon="home" label={say('home')} onClick={onHome} />
        <SoundButton />
      </header>
      <main className={s.main}>
        <Stars count={stars} label={say('starsLabel', { n: stars })} />
        <h1 className={s.title}>
          <Txt k={outOfLives ? 'livesGone' : 'roundDone'} />
        </h1>
        {outOfLives && (
          <p>
            <Txt k="livesGoneBody" />
          </p>
        )}

        <dl className={s.tally}>
          <div>
            <dt>
              <Txt k="correctCount" />
            </dt>
            <dd>
              {correct}/{pool.length}
            </dd>
          </div>
          <div>
            <dt>
              <Txt k="score" />
            </dt>
            <dd>{score}</dd>
          </div>
          <div>
            <dt>
              <Txt k="rank" />
            </dt>
            <dd className={s.rank}>{rank}</dd>
          </div>
        </dl>

        <div className={s.actions}>
          <Button block icon="restart" onClick={outOfLives ? resetGame : () => startPlay(category)}>
            <Txt k={outOfLives ? 'startAgain' : 'playAgain'} inline />
          </Button>
          <Button block variant="secondary" onClick={onHome}>
            <Txt k="chooseAnother" inline />
          </Button>
        </div>

        <ul className={s.review}>
          {round.map(r => {
            const item = pool.find(p => p.id === r.itemId);
            if (!item) return null;
            return (
              <li key={r.itemId} data-outcome={r.outcome}>
                <ItemPicture item={item} />
                <p>
                  <span className={s.saying} lang="sn">
                    {category === 'proverbs' ? `${firstHalf(item.prompt)} ${item.answer}` : item.prompt}
                  </span>
                  <span className={s.meaning}>{category === 'proverbs' ? item.explanation : item.answer}</span>
                </p>
                <span className={s.mark}>
                  <Icon name={OUTCOME_ICON[r.outcome]} size={20} />
                  <span className="sr-only">{say(`result.${r.outcome}`)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
