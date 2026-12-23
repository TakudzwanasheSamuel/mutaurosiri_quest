"use client";

import { useApp } from '@/context/AppContext';
import type { Lang } from '@/lib/i18n';
import { Icon, IconButton } from '@/components/kit';
import s from './LanguageScreen.module.css';

const OPTIONS: { id: Lang; title: string; sample: string }[] = [
  { id: 'sn', title: 'ChiShona', sample: 'Tanga' },
  { id: 'en', title: 'English', sample: 'Start' },
  { id: 'both', title: 'ChiShona + English', sample: 'Tanga / Start' },
];

export function LanguageScreen({ firstRun, onDone }: Readonly<{ firstRun?: boolean; onDone: () => void }>) {
  const { lang, setLang, say } = useApp();
  return (
    <main className={s.screen}>
      {!firstRun && (
        <div className={s.top}>
          <IconButton icon="back" label={say('back')} onClick={onDone} />
        </div>
      )}
      <div className={s.body}>
        <img src="/brand/emblem.webp" alt="" width={168} height={168} />
        {/* Always in both languages: the learner has not chosen yet. */}
        <h1 className={s.title} id="lang-title">
          <span lang="sn">Sarudza mutauro</span>
          <span className={s.sub} lang="en">
            Choose your language
          </span>
        </h1>
        <div className={s.options} role="group" aria-labelledby="lang-title">
          {OPTIONS.map(o => (
            <button
              key={o.id}
              type="button"
              className={s.option}
              aria-pressed={!firstRun && lang === o.id}
              onClick={() => {
                setLang(o.id);
                onDone();
              }}
            >
              <span>
                <span className={s.name}>{o.title}</span>
                <span className={s.sample}>{o.sample}</span>
              </span>
              <Icon name={!firstRun && lang === o.id ? 'check' : 'next'} size={28} />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
