"use client";

import { useMutaurosiri } from '@/context/MutaurosiriContext';
import { useAudioManager } from '@/context/AudioContext';
import { CATEGORY_META, type MutaurosiriCategory } from '@/data/mutaurosiri';
import { IconRound } from '@/components/mutaurosiri/icon-round';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback } from 'react';
import {
  GraduationCap,
  Maximize2,
  Volume2,
  VolumeX,
} from 'lucide-react';

const LOGO_SRC = '/mutauro_siri_logo.png';

const CATEGORIES: MutaurosiriCategory[] = ['proverbs', 'metaphors', 'ideophones'];

export function Header() {
  const { appPhase, switchCategory, category, resetGame, goHome } =
    useMutaurosiri();
  const { toggleMute, isMuted, playClick } = useAudioManager();

  const handleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      /* noop */
    }
  }, []);

  const isLanding = appPhase === 'landing';

  return (
    <header className="shrink-0 w-full max-w-[1200px] mx-auto px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-2xl overflow-hidden ring-[2.5px] ring-amber-400/45 shadow-lg shadow-black/35 bg-gradient-to-br from-amber-950/60 to-black/50">
          <Image
            src={LOGO_SRC}
            alt=""
            width={44}
            height={44}
            className="object-contain p-1 w-full h-full"
            priority
          />
        </div>
        <div className="leading-tight min-w-0">
          <h1 className="text-base font-bold m-0 text-white truncate">
            Mutaurosiri Quest
          </h1>
          <p className="text-[10px] text-white/60 hidden sm:block truncate">
            {isLanding
              ? 'Shona oral art forms · Proverbs, metaphors, ideophones'
              : `${CATEGORY_META[category].label}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap justify-end">
        {!isLanding && (
          <>
            <label className="game-select flex items-center gap-1.5 max-w-[200px]">
              <span className="text-[10px] text-white/50 sr-only sm:not-sr-only sm:inline">
                Genre
              </span>
              <select
                value={category}
                onChange={(e) => {
                  playClick();
                  switchCategory(e.target.value as MutaurosiriCategory);
                }}
                className="bg-transparent border-none outline-none text-white text-[13px] max-w-[160px]"
                aria-label="Learning genre"
              >
                {CATEGORIES.map((id) => (
                  <option
                    key={id}
                    value={id}
                    className="bg-[#0b1b3a] text-white"
                  >
                    {CATEGORY_META[id].short}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                playClick();
                resetGame();
              }}
              className="game-btn game-btn-primary text-xs px-2 py-1.5"
            >
              Reset
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                goHome();
              }}
              className="game-btn text-xs px-2 py-1.5"
            >
              Home
            </button>
          </>
        )}

        {isLanding && (
          <Link
            href="/teacher"
            className="game-btn text-xs px-2.5 py-1.5 inline-flex items-center gap-2"
            onClick={() => playClick()}
          >
            <GraduationCap
              className="h-[18px] w-[18px] shrink-0 text-amber-200"
              strokeWidth={2.5}
              aria-hidden
            />
            Teachers
          </Link>
        )}

        <button
          type="button"
          onClick={() => {
            playClick();
            toggleMute();
          }}
          className="p-0 border-none bg-transparent rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          <IconRound icon={isMuted ? VolumeX : Volume2} size="sm" />
        </button>

        <button
          type="button"
          onClick={() => {
            playClick();
            handleFullscreen();
          }}
          className="hidden sm:block p-0 border-none bg-transparent rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
          aria-label="Toggle fullscreen"
        >
          <IconRound icon={Maximize2} size="sm" />
        </button>
      </div>
    </header>
  );
}
