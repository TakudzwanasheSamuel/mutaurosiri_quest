import type { MutaurosiriCategory, MutaurosiriDataset, MutaurosiriItem } from '@/data/mutaurosiri';

export const MUTAUROSIRI_STORAGE = {
  state: 'mutaurosiri_state_v1',
  customData: 'mutaurosiri_custom_data_v1',
  teacherPin: 'mutaurosiri_teacher_pin_v1',
} as const;

export function cloneDataset(data: MutaurosiriDataset): MutaurosiriDataset {
  return JSON.parse(JSON.stringify(data)) as MutaurosiriDataset;
}

export function normalize(text: string): string {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:]/g, '')
    .replace(/\s+/g, ' ');
}

export function shuffle<T>(array: T[]): T[] {
  return [...array].sort(() => Math.random() - 0.5);
}

export function getRank(score: number): string {
  if (score >= 120) return 'Nhaka Master';
  if (score >= 80) return 'Culture Champion';
  if (score >= 40) return 'Heritage Explorer';
  return 'Starter';
}

export function isCorrectAnswer(input: string, item: MutaurosiriItem): boolean {
  const cleaned = normalize(input);
  if (cleaned === normalize(item.answer)) return true;
  if (Array.isArray(item.accept)) {
    return item.accept.some(
      (a) =>
        cleaned.includes(normalize(a)) || normalize(a).includes(cleaned),
    );
  }
  return false;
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
  localStorage.setItem(MUTAUROSIRI_STORAGE.customData, JSON.stringify(data));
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
