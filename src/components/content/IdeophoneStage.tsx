"use client";

import type React from 'react';
import type { MutaurosiriItem } from '@/data/mutaurosiri';
import { performanceFor } from '@/lib/performance';
import s from './IdeophoneStage.module.css';

/**
 * The word acting out its own meaning: ndo-o goes dark, ngwe-e shines,
 * ngondongondo falls to pieces. Give it a new `key` to play it again.
 */
export function IdeophoneStage({ item, playing }: Readonly<{ item: MutaurosiriItem; playing: boolean }>) {
  const act = performanceFor(item);
  return (
    <div className={s.stage} data-act={act} data-playing={playing} data-testid="ideophone-stage">
      {act === 'shine' && <span className={s.rays} aria-hidden="true" />}
      {act === 'stare' && (
        <span className={s.eyes} aria-hidden="true">
          <i />
          <i />
        </span>
      )}
      <span className={s.word} lang="sn" data-long={item.prompt.length > 8}>
        <span className="sr-only">{item.prompt}</span>
        {Array.from(item.prompt).map((ch, i) => (
          <span key={i} aria-hidden="true" className={s.letter} style={{ '--i': i, '--tilt': `${((i * 47) % 70) - 35}deg` } as React.CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </div>
  );
}
