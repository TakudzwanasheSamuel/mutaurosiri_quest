"use client";

import type { MutaurosiriCategory, MutaurosiriItem } from '@/data/mutaurosiri';
import { Button, Txt } from '@/components/kit';
import { IdeophoneStage } from '@/components/content/IdeophoneStage';
import { UncheckedNote } from '@/components/content/UncheckedNote';
import { ItemPicture } from '@/components/content/ItemPicture';
import { fullSaying, sayingDetails } from '@/lib/saying';
import { speak } from '@/lib/speech';
import s from './MeetCard.module.css';

/** Introduces a saying before it is ever asked about. */
export function MeetCard({ genre, item, onNext }: Readonly<{ genre: MutaurosiriCategory; item: MutaurosiriItem; onNext: () => void }>) {
  const full = fullSaying(genre, item);
  return (
    <section className={s.meet} aria-labelledby="meet-title">
      <p className={s.new}>
        <Txt k="meet" inline />
      </p>
      <ItemPicture item={item} className={s.picture} />
      {genre === 'ideophones' && <IdeophoneStage item={item} playing />}
      <h2 id="meet-title" className={genre === 'ideophones' ? 'sr-only' : s.title} lang="sn">
        {full}
      </h2>
      <dl className={s.details}>
        {sayingDetails(genre, item)
          .slice(0, 2)
          .map(([k, text]) => (
            <div key={k}>
              <dt>
                <Txt k={k} inline />
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
      </dl>
      <UncheckedNote item={item} />
      <div className={s.actions}>
        <Button block onClick={onNext}>
          <Txt k="gotIt" inline />
        </Button>
        <Button block variant="secondary" icon="soundOn" onClick={() => speak(full)}>
          <Txt k="listen" inline />
        </Button>
      </div>
    </section>
  );
}
