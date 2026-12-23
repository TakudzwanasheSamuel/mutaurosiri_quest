"use client";

import React, { useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { useAudioManager } from '@/context/AudioContext';
import { StringKey, Vars } from '@/lib/i18n';
import { Icon, IconName } from './Icon';
import s from './kit.module.css';

export { Icon } from './Icon';
export type { IconName } from './Icon';

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

/* ── Bilingual text ───────────────────────────── */

/** Text in the chosen language. In bilingual mode ChiShona leads and English follows, smaller. */
export function Txt({ k, vars, inline }: Readonly<{ k: StringKey; vars?: Vars; inline?: boolean }>) {
  const { t } = useApp();
  const { primary, secondary } = t(k, vars);
  if (!secondary) return <span>{primary}</span>;
  return (
    <span className={cx(s.txt, inline && s.inline)}>
      <span lang="sn">{primary}</span>
      <span className={s.secondary} lang="en">
        {secondary}
      </span>
    </span>
  );
}

/* ── Buttons ───────────────────────────── */

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  block?: boolean;
  icon?: IconName;
}

export function Button({ variant = 'primary', block, icon, children, className, onClick, ...rest }: Readonly<ButtonProps>) {
  const { playClick } = useAudioManager();
  return (
    <button
      type="button"
      className={cx(s.button, className)}
      data-variant={variant}
      data-block={block || undefined}
      onClick={e => {
        playClick();
        onClick?.(e);
      }}
      {...rest}
    >
      {icon && <Icon name={icon} size={24} />}
      {children}
    </button>
  );
}

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
}

export function IconButton({ icon, label, className, ...rest }: Readonly<IconButtonProps>) {
  return (
    <button type="button" aria-label={label} title={label} className={cx(s.iconButton, className)} {...rest}>
      <Icon name={icon} size={26} />
    </button>
  );
}

export function SoundButton() {
  const { isMuted, toggleMute } = useAudioManager();
  const { say } = useApp();
  return <IconButton icon={isMuted ? 'soundOff' : 'soundOn'} label={say(isMuted ? 'soundOn' : 'soundOff')} onClick={toggleMute} />;
}

/* ── Stars, lives, progress ───────────────────────────── */

export function Stars({ count, size = 56, label }: Readonly<{ count: number; size?: number; label: string }>) {
  return (
    <span className={s.stars} role="img" aria-label={label}>
      {[1, 2, 3].map(i => (
        <span key={i} className={s.star} data-on={i <= count}>
          <Icon name="star" size={size} />
        </span>
      ))}
    </span>
  );
}

export function Lives({ count }: Readonly<{ count: number }>) {
  const { say } = useApp();
  return (
    <span className={s.lives} role="img" aria-label={say('livesLeft', { n: count })}>
      {[1, 2, 3].map(i => (
        <span key={i} data-on={i <= count}>
          <Icon name="heart" size={24} />
        </span>
      ))}
    </span>
  );
}

export function ProgressBar({ value, max }: Readonly<{ value: number; max: number }>) {
  return (
    <div className={s.progress} aria-hidden="true">
      <div className={s.progressFill} style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  );
}

/* ── Sheet / dialog ───────────────────────────── */

interface SheetProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: React.ReactNode;
}

/** Bottom sheet on phones, centred dialog on wider screens. Traps focus; Escape closes it. */
export function Sheet({ open, onClose, labelledBy, children }: Readonly<SheetProps>) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const restoreTo = document.activeElement as HTMLElement | null;
    const el = panel.current;
    el?.querySelector<HTMLElement>('[data-autofocus], button')?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !el) return;
      const items = el.querySelectorAll<HTMLElement>('button, [href], input');
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      restoreTo?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className={s.overlay}>
      {/* Tapping outside closes the sheet. Keyboard users have Escape and the sheet's own buttons. */}
      <button type="button" className={s.backdrop} tabIndex={-1} aria-hidden="true" data-testid="backdrop" onClick={onClose} />
      <div ref={panel} className={s.panel} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        {children}
      </div>
    </div>
  );
}

/* ── Screen top bar ───────────────────────────── */

export function TopBar({ title, onBack }: Readonly<{ title?: React.ReactNode; onBack: () => void }>) {
  const { say } = useApp();
  return (
    <header className={s.topBar}>
      <IconButton icon="back" label={say('back')} onClick={onBack} />
      <h1 className={s.topTitle}>{title}</h1>
      <SoundButton />
    </header>
  );
}
