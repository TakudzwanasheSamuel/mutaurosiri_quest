import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MutaurosiriProvider } from '@/context/MutaurosiriContext';
import { AudioProvider } from '@/context/AudioContext';
import { Header } from '@/components/layout/Header';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'Mutaurosiri Quest | Shona oral literature',
  description:
    'Learn Shona proverbs, metaphors, and ideophones with illustrated clues, pronunciation support, and heritage-based learning.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Mutaurosiri Quest',
  },
};

export const viewport: Viewport = {
  themeColor: '#0b1b3a',
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <head>
        {/*
          Favicon + Apple touch: Next.js serves `src/app/icon.png` and `apple-icon.png`
          (copies of public/mutauro_siri_logo.png) as the browser tab / home-screen icons.
        */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Alegreya:wght@400;700&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased text-foreground selection:bg-primary/30 selection:text-primary h-screen flex flex-col overflow-hidden">
        <MutaurosiriProvider>
          <AudioProvider>
            <Header />
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {children}
            </div>
            <Toaster />
          </AudioProvider>
        </MutaurosiriProvider>
      </body>
    </html>
  );
}
