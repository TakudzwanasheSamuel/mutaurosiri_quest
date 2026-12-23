"use client";

import { useMutaurosiri } from '@/context/MutaurosiriContext';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { Button, Icon, IconName, TopBar, Txt } from '@/components/kit';
import type { StringKey } from '@/lib/i18n';
import { ItemPicture } from '@/components/content/ItemPicture';
import s from './SetupScreen.module.css';

const RULES: { icon: IconName; text: StringKey }[] = [
  { icon: 'heart', text: 'ruleLives' },
  { icon: 'bulb', text: 'ruleHint' },
  { icon: 'flame', text: 'ruleStreak' },
];

export function SetupScreen({ genre, onBack, onStart }: Readonly<{ genre: MutaurosiriCategory; onBack: () => void; onStart: () => void }>) {
  const { merged } = useMutaurosiri();
  const items = merged[genre];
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
        <div className={s.dock}>
          <Button block onClick={onStart} disabled={items.length === 0}>
            <Txt k="start" inline />
          </Button>
        </div>
      </main>
    </div>
  );
}
