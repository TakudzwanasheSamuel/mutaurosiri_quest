import { render } from '@testing-library/react';
import type React from 'react';
import { AppProvider, SETTINGS_KEY } from '@/context/AppContext';
import { AudioProvider } from '@/context/AudioContext';
import { MutaurosiriProvider } from '@/context/MutaurosiriContext';
import type { Lang } from '@/lib/i18n';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <MutaurosiriProvider>
        <AudioProvider>{children}</AudioProvider>
      </MutaurosiriProvider>
    </AppProvider>
  );
}

export const chooseLanguage = (lang: Lang) => localStorage.setItem(SETTINGS_KEY, JSON.stringify({ lang }));

export const renderApp = (ui: React.ReactNode) => render(<Providers>{ui}</Providers>);
