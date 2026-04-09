import { Feather, Target, Volume2 } from 'lucide-react';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { IconRound } from '@/components/mutaurosiri/icon-round';

const MAP: Record<MutaurosiriCategory, typeof Feather> = {
  proverbs: Feather,
  metaphors: Target,
  ideophones: Volume2,
};

export function CategoryIcon({
  category,
  size = 'md',
  className,
}: {
  category: MutaurosiriCategory;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return <IconRound icon={MAP[category]} size={size} className={className} />;
}
