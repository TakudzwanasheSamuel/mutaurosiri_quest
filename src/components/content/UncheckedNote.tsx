import type { MutaurosiriItem } from '@/data/mutaurosiri';
import { Icon, Txt } from '@/components/kit';
import s from './UncheckedNote.module.css';

/** Says so when no reviewer has approved this saying yet. */
export function UncheckedNote({ item }: Readonly<{ item: MutaurosiriItem }>) {
  if (item.checked !== false) return null;
  return (
    <p className={s.note}>
      <Icon name="info" size={20} />
      <Txt k="beingChecked" inline />
    </p>
  );
}
