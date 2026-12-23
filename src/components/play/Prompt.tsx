"use client";

import type React from 'react';
import type { MutaurosiriCategory, MutaurosiriItem } from '@/data/mutaurosiri';
import { firstHalf } from '@/lib/performance';
import { IdeophoneStage } from '@/components/content/IdeophoneStage';
import { ItemPicture } from '@/components/content/ItemPicture';
import s from './Prompt.module.css';

export type PromptState = 'open' | 'correct' | 'missed';

interface Props {
  genre: MutaurosiriCategory;
  item: MutaurosiriItem;
  state: PromptState;
  /** Where the learner answers. For proverbs it sits inside the missing half. */
  answerSlot: React.ReactNode;
}

/** Each genre asks its question in the way the genre itself works. */
export function Prompt({ genre, item, state, answerSlot }: Readonly<Props>) {
  if (genre === 'proverbs') return <Proverb item={item} state={state} answerSlot={answerSlot} />;
  if (genre === 'metaphors') return <Metaphor item={item} state={state} answerSlot={answerSlot} />;
  return (
    <div className={s.stack}>
      <ItemPicture item={item} className={s.picture} />
      <IdeophoneStage item={item} playing={state !== 'open'} />
      {state === 'open' && answerSlot}
    </div>
  );
}

type PartProps = Omit<Props, 'genre'>;

/** Two stones: the half we give, and the half the learner lays. */
function Proverb({ item, state, answerSlot }: Readonly<PartProps>) {
  return (
    <div className={s.stack}>
      <ItemPicture item={item} className={s.picture} />
      <div className={s.stones} data-state={state} data-testid="proverb">
        <p className={s.stoneTop} lang="sn">
          {firstHalf(item.prompt)}
        </p>
        <div className={s.stoneBottom}>{state === 'open' ? answerSlot : <p lang="sn">{item.answer}</p>}</div>
      </div>
    </div>
  );
}

/** A card: the picture the words paint on the front, the meaning on the back. */
function Metaphor({ item, state, answerSlot }: Readonly<PartProps>) {
  const flipped = state !== 'open';
  return (
    <div className={s.stack}>
      <div className={s.card} data-flipped={flipped} data-testid="metaphor">
        <div className={s.faces}>
          <div className={s.front} aria-hidden={flipped}>
            <ItemPicture item={item} />
            <p lang="sn">{item.prompt}</p>
          </div>
          <div className={s.back} aria-hidden={!flipped}>
            {flipped && (
              <>
                <p className={s.backSaying} lang="sn">
                  {item.prompt}
                </p>
                <p className={s.backMeaning}>{item.answer}</p>
              </>
            )}
          </div>
        </div>
      </div>
      {state === 'open' && answerSlot}
    </div>
  );
}
