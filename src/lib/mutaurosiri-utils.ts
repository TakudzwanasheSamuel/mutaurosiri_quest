/** Names used in the browser's storage. */
export const MUTAUROSIRI_STORAGE = {
  /** Stars and the round in progress. */
  game: 'mutaurosiri_game_v2',
  /** Points and lives from before stars. No longer read. */
  oldState: 'mutaurosiri_state_v1',
} as const;

/** Public URL for clue images under /public/mutaurosiri */
export function itemImageSrc(image: string): string {
  const t = (image || '').trim();
  if (!t) return '';
  if (t.startsWith('http://') || t.startsWith('https://') || t.startsWith('/')) {
    return t;
  }
  const name = t.replace(/^assets\//, '');
  return `/mutaurosiri/${name}`;
}
