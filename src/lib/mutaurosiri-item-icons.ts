import type { LucideIcon } from 'lucide-react';
import {
  ArrowBigRight,
  Beef,
  Bird,
  Dog,
  DoorOpen,
  Eye,
  Footprints,
  HeartHandshake,
  Lightbulb,
  Link2,
  Moon,
  PackageOpen,
  Rabbit,
  Skull,
  Sparkles,
  Zap,
} from 'lucide-react';

/** Lucide icon per bundled item id (clue imagery). Teacher-added items fall back to Lightbulb. */
const ITEM_CLUE_ICONS: Partial<Record<number, LucideIcon>> = {
  1: Rabbit,
  2: Bird,
  3: Beef,
  4: Footprints,
  5: Dog,
  6: ArrowBigRight,
  7: HeartHandshake,
  8: Skull,
  9: Link2,
  10: Zap,
  11: DoorOpen,
  12: Moon,
  13: Sparkles,
  14: Eye,
  15: PackageOpen,
};

export function getItemClueIcon(id: number): LucideIcon {
  return ITEM_CLUE_ICONS[id] ?? Lightbulb;
}
