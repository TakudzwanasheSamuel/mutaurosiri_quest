"use client";

import type React from 'react';
import { Txt } from '@/components/kit';
import type { StringKey } from '@/lib/i18n';
import s from './Choices.module.css';

export interface Choice {
  id: string;
  label: React.ReactNode;
}

interface Props {
  ask: StringKey;
  choices: Choice[];
  /** Choices already tried and found wrong. */
  wrong: string[];
  layout: 'list' | 'grid';
  onAnswer: (id: string) => void;
}

/** One tap answers. A wrong choice is crossed out, and the rest stay open. */
export function Choices({ ask, choices, wrong, layout, onAnswer }: Readonly<Props>) {
  return (
    <div className={s.choices} role="group" aria-labelledby="choices-ask">
      <p className={s.ask} id="choices-ask">
        <Txt k={ask} inline />
      </p>
      <div className={s.options} data-layout={layout}>
        {choices.map(c => (
          <button key={c.id} type="button" className={s.option} disabled={wrong.includes(c.id)} onClick={() => onAnswer(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
