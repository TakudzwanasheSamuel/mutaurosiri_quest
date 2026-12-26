"use client";

import { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useContent } from '@/context/ContentContext';
import { useGame } from '@/context/GameContext';
import type { MutaurosiriCategory, MutaurosiriItem } from '@/data/mutaurosiri';
import { Icon, Stars, TopBar, Txt } from '@/components/kit';
import { ItemPicture } from '@/components/content/ItemPicture';
import { SayingSheet } from '@/components/content/SayingSheet';
import { firstHalf } from '@/lib/performance';
import s from './LearnScreen.module.css';

type Filter = 'all' | MutaurosiriCategory;
export interface Saying {
  genre: MutaurosiriCategory;
  item: MutaurosiriItem;
}

const FILTERS: Filter[] = ['all', 'proverbs', 'metaphors', 'ideophones'];

function matches({ item }: Saying, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [firstHalf(item.prompt), item.answer, item.english, item.explanation, ...(item.keywords ?? [])].join(' ').toLowerCase().includes(needle);
}

export function LearnScreen({ onBack }: Readonly<{ onBack: () => void }>) {
  const { say } = useApp();
  const { content } = useContent();
  const { progress } = useGame();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Saying | null>(null);

  const all = useMemo<Saying[]>(
    () => (['proverbs', 'metaphors', 'ideophones'] as const).flatMap(genre => content[genre].map(item => ({ genre, item }))),
    [content],
  );
  const shown = all.filter(x => (filter === 'all' || x.genre === filter) && matches(x, query));

  return (
    <div className={s.screen}>
      <TopBar title={<Txt k="learnTitle" inline />} onBack={onBack} />
      <main className={s.main}>
        <label className={s.search}>
          <Icon name="search" size={24} />
          <span className="sr-only">{say('search')}</span>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={say('search')} autoComplete="off" spellCheck={false} />
        </label>
        <div className={s.filters} role="group" aria-label={say('learnTitle')}>
          {FILTERS.map(f => (
            <button key={f} type="button" className={s.filter} data-genre={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? <Txt k="filterAll" inline /> : <Txt k={`genre.${f}`} inline />}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className={s.empty}>
            <Txt k="noResults" />
          </p>
        ) : (
          <ul className={s.grid}>
            {shown.map(x => (
              <li key={`${x.genre}-${x.item.id}`} data-genre={x.genre}>
                <button type="button" className={s.tile} onClick={() => setOpen(x)}>
                  <ItemPicture item={x.item} />
                  <span className={s.name} lang="sn">
                    {firstHalf(x.item.prompt)}
                  </span>
                  {progress[x.item.id] && (
                    <span className={s.stars}>
                      <Stars still count={progress[x.item.id].stars} size={20} label={say('starsLabel', { n: progress[x.item.id].stars })} />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SayingSheet saying={open} onClose={() => setOpen(null)} />
    </div>
  );
}
