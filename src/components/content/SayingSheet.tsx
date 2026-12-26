"use client";

import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { MutaurosiriCategory, MutaurosiriItem } from '@/data/mutaurosiri';
import { Button, IconButton, Sheet, Txt } from '@/components/kit';
import { fullSaying, sayingDetails } from '@/lib/saying';
import { speak } from '@/lib/speech';
import { IdeophoneStage } from './IdeophoneStage';
import { ItemPicture } from './ItemPicture';
import { UncheckedNote } from './UncheckedNote';
import s from './SayingSheet.module.css';

interface Props {
  saying: { genre: MutaurosiriCategory; item: MutaurosiriItem } | null;
  onClose: () => void;
}

/** Everything about one saying. Ideophones act themselves out, and again on every tap. */
export function SayingSheet({ saying, onClose }: Readonly<Props>) {
  const { say } = useApp();
  const [plays, setPlays] = useState(0);
  useEffect(() => {
    setPlays(0);
  }, [saying]);

  if (!saying) return null;
  const { genre, item } = saying;
  const full = fullSaying(genre, item);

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
          {sayingDetails(genre, item).map(([k, text]) => (
            <div key={k}>
              <dt>
                <Txt k={k} inline />
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <UncheckedNote item={item} />
        <Button block icon="soundOn" onClick={() => speak(full)}>
          <Txt k="listen" inline />
        </Button>
      </article>
    </Sheet>
  );
}
