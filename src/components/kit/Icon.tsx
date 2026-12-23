const PATHS = {
  home: 'M3.5 11 12 3.5l8.5 7.5M6 9.5V20h4.5v-5.5h3V20H18V9.5',
  soundOn: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.8 9a4.5 4.5 0 0 1 0 6M18.6 6.4a8.3 8.3 0 0 1 0 11.2',
  soundOff: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5',
  book: 'M3 5h5.5A3.5 3.5 0 0 1 12 8.5V20a2.6 2.6 0 0 0-2.6-2.6H3zM21 5h-5.5A3.5 3.5 0 0 0 12 8.5V20a2.6 2.6 0 0 1 2.6-2.6H21z',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.6 2.6 3.7 5.6 3.7 9s-1.1 6.4-3.7 9M12 3c-2.6 2.6-3.7 5.6-3.7 9s1.1 6.4 3.7 9',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  back: 'M14.5 5.5 8 12l6.5 6.5',
  next: 'M9.5 5.5 16 12l-6.5 6.5',
  restart: 'M4 12a8 8 0 1 0 2.4-5.7M4 4.5v4.5h4.5',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5h.01',
  bulb: 'M9 17.5h6M10 20.5h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-.8 1.2-.8 3h-5.4c0-1.8-.2-2.5-.8-3z',
  skip: 'M5.5 6l6 6-6 6M12.5 6l6 6-6 6',
} as const;

const FILLED = {
  star: 'M12 2.6l2.85 5.95 6.5.82-4.8 4.5 1.24 6.45L12 17.2l-5.79 3.12 1.24-6.45-4.8-4.5 6.5-.82z',
  heart: 'M12 20.5C5.5 16 3 12.7 3 9.2A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 2.2c0 3.5-2.5 6.8-9 11.3z',
  flame: 'M12.5 2.5c.8 3.5 5.5 6 5.5 11a6 6 0 0 1-12 0c0-2.5 1.2-4 2.5-5.3.2 1.6.8 2.5 1.7 3 .6-3-.2-5.7 2.3-8.7z',
} as const;

export type IconName = keyof typeof PATHS | keyof typeof FILLED;

/** One icon set for the whole app: rounded strokes to match Fredoka. */
export function Icon({ name, size = 24 }: Readonly<{ name: IconName; size?: number }>) {
  const filled = name in FILLED;
  const d = filled ? FILLED[name as keyof typeof FILLED] : PATHS[name as keyof typeof PATHS];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
