import { writeJSON } from './storage';
import type { MutaurosiriCategory, MutaurosiriDataset, MutaurosiriItem } from '@/data/mutaurosiri';

export const MUTAUROSIRI_STORAGE = {
  /** Stars and the round in progress. */
  game: 'mutaurosiri_game_v2',
  /** Points and lives from before stars. No longer read. */
  oldState: 'mutaurosiri_state_v1',
  customData: 'mutaurosiri_custom_data_v1',
  teacherPin: 'mutaurosiri_teacher_pin_v1',
} as const;

export function cloneDataset(data: MutaurosiriDataset): MutaurosiriDataset {
  return JSON.parse(JSON.stringify(data)) as MutaurosiriDataset;
}

export function mergeDataset(
  base: MutaurosiriDataset,
  custom: Partial<Record<MutaurosiriCategory, MutaurosiriItem[]>>,
): MutaurosiriDataset {
  const out = cloneDataset(base);
  (Object.keys(out) as MutaurosiriCategory[]).forEach((cat) => {
    if (Array.isArray(custom[cat])) {
      out[cat] = [...out[cat], ...custom[cat]!];
    }
  });
  return out;
}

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

export function loadCustomData(): Partial<Record<MutaurosiriCategory, MutaurosiriItem[]>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(MUTAUROSIRI_STORAGE.customData);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<Record<MutaurosiriCategory, MutaurosiriItem[]>>;
  } catch {
    return {};
  }
}

export function saveCustomData(
  data: Partial<Record<MutaurosiriCategory, MutaurosiriItem[]>>,
): void {
  if (typeof window === 'undefined') return;
  writeJSON(MUTAUROSIRI_STORAGE.customData, data);
}

export function getTeacherPin(): string {
  if (typeof window === 'undefined') return '1234';
  return localStorage.getItem(MUTAUROSIRI_STORAGE.teacherPin) || '1234';
}

export function setTeacherPin(pin: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MUTAUROSIRI_STORAGE.teacherPin, pin);
}

export function nextItemId(merged: MutaurosiriDataset): number {
  const all = [...merged.proverbs, ...merged.metaphors, ...merged.ideophones];
  return Math.max(0, ...all.map((i) => i.id)) + 1;
}
