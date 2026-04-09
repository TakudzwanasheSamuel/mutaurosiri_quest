import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const iconPx = { sm: 16, md: 22, lg: 28 };
const box = {
  sm: 'h-9 w-9 min-h-9 min-w-9',
  md: 'h-11 w-11 min-h-11 min-w-11',
  lg: 'h-14 w-14 min-h-14 min-w-14',
};

export function IconRound({
  icon: Icon,
  size = 'md',
  className,
  'aria-hidden': ariaHidden = true,
}: {
  icon: LucideIcon;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  'aria-hidden'?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full',
        'bg-gradient-to-br from-amber-200/30 via-amber-500/18 to-amber-950/55',
        'ring-[2.5px] ring-amber-400/45',
        'shadow-lg shadow-black/35 text-amber-50',
        box[size],
        className,
      )}
    >
      <Icon
        size={iconPx[size]}
        strokeWidth={2.75}
        className="drop-shadow-sm"
        aria-hidden={ariaHidden}
      />
    </span>
  );
}
