"use client";

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Button, Txt } from '@/components/kit';
import { rightStart } from '@/lib/game';
import s from './TileBuilder.module.css';

interface Props {
  tiles: string[];
  answer: string;
  onAnswer: (given: string) => void;
}

/**
 * Builds the ending of a proverb from words. After a wrong try, the words that
 * were already right from the start stay in place and the rest go back.
 */
export function TileBuilder({ tiles, answer, onAnswer }: Readonly<Props>) {
  const { say } = useApp();
  /** Positions in `tiles`, in the order they were laid. */
  const [laid, setLaid] = useState<number[]>([]);
  const [locked, setLocked] = useState(0);

  const check = () => {
    const given = laid.map(i => tiles[i]);
    onAnswer(given.join(' '));
    const keep = rightStart(given, answer);
    setLocked(keep);
    setLaid(laid.slice(0, keep));
  };

  return (
    <div className={s.builder}>
      <p className={s.label} id="tiles-label">
        <Txt k="ask.proverbs" inline />
      </p>
      <ol className={s.laid} aria-label={say('answerLabel')}>
        {laid.map((i, at) => (
          <li key={i}>
            <button
              type="button"
              lang="sn"
              data-locked={at < locked}
              disabled={at < locked}
              aria-label={at < locked ? tiles[i] : say('removeWord', { w: tiles[i] })}
              onClick={() => setLaid(laid.filter(x => x !== i))}
            >
              {tiles[i]}
            </button>
          </li>
        ))}
        {laid.length === 0 && (
          <li className={s.empty}>
            <Txt k="tapWords" inline />
          </li>
        )}
      </ol>
      <div className={s.tray} role="group" aria-label={say('tapWords')}>
        {tiles.map((word, i) => (
          <button key={`${word}-${i}`} type="button" lang="sn" disabled={laid.includes(i)} onClick={() => setLaid([...laid, i])}>
            {word}
          </button>
        ))}
      </div>
      <Button block onClick={check} disabled={laid.length <= locked}>
        <Txt k="check" inline />
      </Button>
    </div>
  );
}
