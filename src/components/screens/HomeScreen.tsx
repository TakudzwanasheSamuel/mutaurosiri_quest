"use client";

import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useAudioManager } from '@/context/AudioContext';
import { useMutaurosiri } from '@/context/MutaurosiriContext';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { Icon, SoundButton, Txt } from '@/components/kit';
import s from './HomeScreen.module.css';

const LANG_NAME = { en: 'English', sn: 'ChiShona', both: 'ChiShona + English' } as const;

const GENRES: { id: MutaurosiriCategory; picture: string }[] = [
  { id: 'proverbs', picture: '/mutaurosiri/hare_grass.svg' },
  { id: 'metaphors', picture: '/mutaurosiri/candle_water.svg' },
  { id: 'ideophones', picture: '/mutaurosiri/shining_light.svg' },
];

interface Props {
  onGenre: (genre: MutaurosiriCategory) => void;
  onLearn: () => void;
  onLanguage: () => void;
}

export function HomeScreen({ onGenre, onLearn, onLanguage }: Readonly<Props>) {
  const { lang, say } = useApp();
  const { score, rank } = useMutaurosiri();
  const { playClick } = useAudioManager();
  const tap = (go: () => void) => () => {
    playClick();
    go();
  };

  return (
    <div className={s.screen}>
      <header className={s.top}>
        <button type="button" className={s.language} onClick={onLanguage} aria-label={`${say('language')}: ${LANG_NAME[lang ?? 'both']}`}>
          <Icon name="globe" size={24} />
          {LANG_NAME[lang ?? 'both']}
        </button>
        <SoundButton />
      </header>

      <main className={s.layout}>
        <section className={s.hero}>
          <img className={s.emblem} src="/brand/emblem.webp" alt="" width={240} height={240} />
          <div>
            <h1 className={s.wordmark}>Mutaurosiri Quest</h1>
            <p className={s.tagline}>
              <Txt k="tagline" />
            </p>
            {score > 0 && (
              <p className={s.score}>
                <Icon name="star" size={22} />
                <span>
                  {say('points', { n: score })}, {rank}
                </span>
              </p>
            )}
          </div>
        </section>

        <nav className={s.wall} aria-label={say('home')}>
          {GENRES.map(g => (
            <button key={g.id} type="button" className={s.genre} data-genre={g.id} onClick={tap(() => onGenre(g.id))}>
              <span className={s.genreText}>
                <span className={s.genreName}>
                  <Txt k={`genre.${g.id}`} />
                </span>
                <span className={s.genreDesc}>
                  <Txt k={`desc.${g.id}`} />
                </span>
              </span>
              <img className={s.genreArt} src={g.picture} alt="" width={240} height={180} />
            </button>
          ))}
          <button type="button" className={s.learn} onClick={tap(onLearn)}>
            <Icon name="book" size={28} />
            <span>
              <span className={s.learnName}>
                <Txt k="learnTitle" inline />
              </span>
              <span className={s.learnDesc}>
                <Txt k="learnDesc" />
              </span>
            </span>
          </button>
          <Link href="/teacher" className={s.teachers}>
            <Txt k="teachers" inline />
          </Link>
        </nav>
      </main>
    </div>
  );
}
