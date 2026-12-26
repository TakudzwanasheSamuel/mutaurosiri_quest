"use client";

import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useMutaurosiri } from '@/context/MutaurosiriContext';
import type { MutaurosiriCategory, MutaurosiriItem } from '@/data/mutaurosiri';
import { Button, IconButton, Sheet, Txt } from '@/components/kit';
import { firstHalf } from '@/lib/performance';
import type { StringKey } from '@/lib/i18n';
import { IdeophoneStage } from './IdeophoneStage';
import { ItemPicture } from './ItemPicture';
import s from './SayingSheet.module.css';

interface Props {
  saying: { genre: MutaurosiriCategory; item: MutaurosiriItem } | null;
  onClose: () => void;
}

function details(genre: MutaurosiriCategory, item: MutaurosiriItem): [StringKey, string][] {
  if (genre === 'proverbs') return [['literally', item.english], ['meaning', item.explanation]];
  if (genre === 'metaphors') return [['literally', item.english], ['meaning', item.answer], ['whenUsed', item.explanation]];
  return [['meaning', item.answer], ['literally', item.english], ['whenUsed', item.explanation]];
}

/** Everything about one saying. Ideophones act themselves out, and again on every tap. */
export function SayingSheet({ saying, onClose }: Readonly<Props>) {
  const { say } = useApp();
  const { speak } = useMutaurosiri();
  const [plays, setPlays] = useState(0);
  useEffect(() => {
    setPlays(0);
  }, [saying]);

  if (!saying) return null;
  const { genre, item } = saying;
  const full = genre === 'proverbs' ? `${firstHalf(item.prompt)} ${item.answer}` : item.prompt;

  return (
    <Sheet open onClose={onClose} labelledBy="saying-title">
      <article className={s.saying} data-genre={genre}>
        <header className={s.head}>
          <p>
            <Txt k={`genre.${genre}`} inline />
          </p>
          <IconButton icon="close" label={say('close')} onClick={onClose} />
        </header>
        <ItemPicture item={item} className={s.picture} />
        {genre === 'ideophones' ? (
          <>
            <h2 id="saying-title" className="sr-only">
              {full}
            </h2>
            <button type="button" className={s.stage} onClick={() => setPlays(n => n + 1)} aria-label={`${full}. ${say('watchAgain')}`}>
              <IdeophoneStage key={plays} item={item} playing />
            </button>
            <p className={s.tip}>
              <Txt k="watchAgain" inline />
            </p>
          </>
        ) : (
          <h2 id="saying-title" className={s.title} lang="sn">
            {full}
          </h2>
        )}
        <dl className={s.details}>
          {details(genre, item).map(([k, text]) => (
            <div key={k}>
              <dt>
                <Txt k={k} inline />
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <Button block icon="soundOn" onClick={() => speak(full)}>
          <Txt k="listen" inline />
        </Button>
      </article>
    </Sheet>
  );
}
