"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useContent } from '@/context/ContentContext';
import { useGame } from '@/context/GameContext';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { HomeScreen } from './screens/HomeScreen';
import { LanguageScreen } from './screens/LanguageScreen';
import { LearnScreen } from './screens/LearnScreen';
import { PlayScreen } from './screens/PlayScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { SetupScreen } from './screens/SetupScreen';

type Screen = 'home' | 'setup' | 'play' | 'learn' | 'language';

/**
 * Switches between screens. Each step away from home adds a browser history
 * entry, so the Android back button steps back instead of closing the app.
 */
export function App() {
  const { ready: settingsReady, lang } = useApp();
  const { ready: gameReady, round, start, leave } = useGame();
  const { settle } = useContent();
  const [stack, setStack] = useState<Screen[]>(['home']);
  const [genre, setGenre] = useState<MutaurosiriCategory>('proverbs');
  const screen = stack[stack.length - 1];
  const resumed = useRef(false);

  useEffect(() => {
    const onPop = () => setStack(st => (st.length > 1 ? st.slice(0, -1) : st));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = useCallback((next: Screen) => {
    window.history.pushState({ screen: next }, '');
    setStack(st => [...st, next]);
  }, []);

  const back = useCallback(() => window.history.back(), []);

  const home = useCallback(() => {
    if (stack.length > 1) {
      window.history.go(1 - stack.length);
      setStack(['home']);
    }
  }, [stack.length]);

  // A refresh in the middle of a round carries on where it stopped.
  useEffect(() => {
    if (!gameReady || resumed.current) return;
    resumed.current = true;
    if (round) open('play');
  }, [gameReady, round, open]);

  // Newly approved content comes in between rounds, never during one.
  useEffect(() => {
    if (gameReady && !round && screen !== 'play') settle();
  }, [gameReady, round, screen, settle]);

  // Leaving the round, by any route, ends it. Stars are already saved.
  const previous = useRef<Screen>(screen);
  useEffect(() => {
    if (previous.current === 'play' && screen !== 'play') leave();
    previous.current = screen;
    window.scrollTo(0, 0);
  }, [screen, leave]);

  if (!settingsReady || !gameReady) return null;
  if (!lang) return <LanguageScreen firstRun onDone={() => undefined} />;

  switch (screen) {
    case 'language':
      return <LanguageScreen onDone={back} />;
    case 'setup':
      return (
        <SetupScreen
          genre={genre}
          onBack={back}
          onStart={mode => {
            start(genre, mode);
            open('play');
          }}
        />
      );
    case 'play':
      if (!round) return null;
      return round.done ? <ResultsScreen round={round} onHome={home} /> : <PlayScreen round={round} onLeave={home} />;
    case 'learn':
      return <LearnScreen onBack={back} />;
    default:
      return (
        <HomeScreen
          onGenre={g => {
            setGenre(g);
            open('setup');
          }}
          onLearn={() => open('learn')}
          onLanguage={() => open('language')}
        />
      );
  }
}
