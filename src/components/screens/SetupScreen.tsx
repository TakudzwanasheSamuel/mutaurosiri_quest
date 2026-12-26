"use client";

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useContent } from '@/context/ContentContext';
import { useGame } from '@/context/GameContext';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { Button, Icon, IconName, TopBar, Txt } from '@/components/kit';
import { Mode, summary } from '@/lib/game';
import type { StringKey } from '@/lib/i18n';
import { ItemPicture } from '@/components/content/ItemPicture';
import s from './SetupScreen.module.css';

const RULES: { icon: IconName; text: StringKey }[] = [
  { icon: 'restart', text: 'ruleTries' },
  { icon: 'star', text: 'ruleStar' },
  { icon: 'bulb', text: 'ruleBack' },
];

const MODES: { id: Mode; label: StringKey }[] = [
  { id: 'tap', label: 'modeTap' },
  { id: 'type', label: 'modeType' },
];

interface Props {
  genre: MutaurosiriCategory;
  onBack: () => void;
  onStart: (mode: Mode) => void;
}

export function SetupScreen({ genre, onBack, onStart }: Readonly<Props>) {
  const { say } = useApp();
  const { content } = useContent();
  const { progress } = useGame();
  const [mode, setMode] = useState<Mode>('tap');
  const items = content[genre];
  const { stars, maxStars } = summary(items, progress);

  return (
    <div className={s.screen} data-genre={genre}>
      <TopBar title={<Txt k={`genre.${genre}`} inline />} onBack={onBack} />
      <main className={s.main}>
        <div className={s.pictures} aria-hidden="true">
          {items.slice(0, 5).map(item => (
            <ItemPicture key={item.id} item={item} />
          ))}
        </div>
        <p className={s.about}>
          <Txt k={`about.${genre}`} />
        </p>
        {stars > 0 && (
          <p className={s.tally}>
            <Icon name="star" size={24} />
            {say('starTotal', { n: stars, max: maxStars })}
          </p>
        )}
        <section className={s.rules}>
          <h2>
            <Txt k="howItWorks" inline />
          </h2>
          <ul>
            {RULES.map(r => (
              <li key={r.text}>
                <Icon name={r.icon} size={26} />
                <Txt k={r.text} />
              </li>
            ))}
          </ul>
        </section>
        <section className={s.rules}>
          <h2 id="mode-title">
            <Txt k="howToAnswer" inline />
          </h2>
          <div className={s.modes} role="group" aria-labelledby="mode-title">
            {MODES.map(m => (
              <button key={m.id} type="button" className={s.mode} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
                <Txt k={m.label} />
              </button>
            ))}
          </div>
        </section>
        <div className={s.dock}>
          <Button block onClick={() => onStart(mode)} disabled={items.length === 0}>
            <Txt k="start" inline />
          </Button>
        </div>
      </main>
    </div>
  );
}
