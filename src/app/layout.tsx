import type { Metadata, Viewport } from 'next';
/* Fonts ship with the app, so nothing is fetched from Google. Andika was designed for beginning readers. */
import '@fontsource-variable/fredoka/wght.css';
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { AudioProvider } from '@/context/AudioContext';
import { ContentProvider } from '@/context/ContentContext';
import { GameProvider } from '@/context/GameContext';

export const metadata: Metadata = {
  title: 'Mutaurosiri Quest | Tsumo, madimikira, nyaudzosingwi',
  description: 'Learn Shona proverbs, metaphors and ideophones with picture clues, in ChiShona and English.',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Mutaurosiri Quest' },
};

export const viewport: Viewport = {
  themeColor: '#f1f5f5',
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <ContentProvider>
            <GameProvider>
              <AudioProvider>{children}</AudioProvider>
            </GameProvider>
          </ContentProvider>
        </AppProvider>
      </body>
    </html>
  );
}
