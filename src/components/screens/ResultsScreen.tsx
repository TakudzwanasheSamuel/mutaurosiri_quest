"use client";

import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useContent } from '@/context/ContentContext';
import { useGame } from '@/context/GameContext';
import { Button, IconButton, SoundButton, Stars, Txt } from '@/components/kit';
import { ItemPicture } from '@/components/content/ItemPicture';
import { Round, roundStars, summary } from '@/lib/game';
import { fullSaying, shortMeaning } from '@/lib/saying';
import s from './ResultsScreen.module.css';

const OUTCOMES = ['first', 'helped', 'shown'] as const;

export function ResultsScreen({ round, onHome }: Readonly<{ round: Round; onHome: () => void }>) {
  const { say } = useApp();
  const { content, byId } = useContent();
  const { progress, start } = useGame();
  const { genre, results } = round;
  const stars = roundStars(results);
  const overall = summary(Object.values(content).flat(), progress);

  // The last question may have been scrolled; results always open at the top.
  // Braces matter: scrollTo returns a promise in newer browsers, and React would treat it as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className={s.screen} data-genre={genre}>
      <header className={s.top}>
        <IconButton icon="home" label={say('home')} onClick={onHome} />
        <SoundButton />
      </header>
      <main className={s.main}>
        <Stars count={stars} label={say('starsLabel', { n: stars })} />
        <h1 className={s.title}>
          <Txt k="roundDone" />
        </h1>

        <dl className={s.tally}>
          {OUTCOMES.map(o => (
            <div key={o} data-outcome={o}>
              <dt>
                <Txt k={`result.${o}`} />
              </dt>
              <dd>{results.filter(r => r.outcome === o).length}</dd>
            </div>
          ))}
        </dl>
        <p className={s.rank}>
          {say('starTotal', { n: overall.stars, max: overall.maxStars })}, {say(`rank.${overall.rank}`)}
        </p>

        <div className={s.actions}>
          <Button block icon="restart" onClick={() => start(genre, round.mode)}>
            <Txt k="playAgain" inline />
          </Button>
          <Button block variant="secondary" onClick={onHome}>
            <Txt k="chooseAnother" inline />
          </Button>
        </div>

        <ul className={s.review}>
          {results.map(r => {
            const item = byId.get(r.itemId);
            if (!item) return null;
            const earned = progress[item.id]?.stars ?? 0;
            return (
              <li key={r.itemId}>
                <ItemPicture item={item} />
                <div>
                  <p className={s.saying} lang="sn">
                    {fullSaying(genre, item)}
                  </p>
                  <p className={s.meaning}>{shortMeaning(genre, item)}</p>
                  <Stars still count={earned} size={20} label={`${say(`result.${r.outcome}`)}. ${say('starsLabel', { n: earned })}`} />
                </div>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
