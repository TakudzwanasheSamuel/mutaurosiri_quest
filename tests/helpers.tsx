import { render } from '@testing-library/react';
import type React from 'react';
import { AppProvider, SETTINGS_KEY } from '@/context/AppContext';
import { AudioProvider } from '@/context/AudioContext';
import { ContentProvider } from '@/context/ContentContext';
import { GameProvider } from '@/context/GameContext';
import type { Lang } from '@/lib/i18n';

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AppProvider>
      <ContentProvider>
        <GameProvider>
          <AudioProvider>{children}</AudioProvider>
        </GameProvider>
      </ContentProvider>
    </AppProvider>
  );
}

export const chooseLanguage = (lang: Lang) => localStorage.setItem(SETTINGS_KEY, JSON.stringify({ lang }));

export const renderApp = (ui: React.ReactNode) => render(<Providers>{ui}</Providers>);
