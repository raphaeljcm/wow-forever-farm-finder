import { tv } from 'tailwind-variants';

import { useLocale } from '@/hooks/use-locale';
import { getDemandLevel } from '@/lib/demand';
import type { ItemRow } from '@/lib/types';

interface DemandBadgeProps {
  row: Pick<ItemRow, 'soldPerDay' | 'listed'>;
}

const dot = tv({
  base: 'size-2 rounded-full',
  variants: {
    level: { fast: 'bg-up', steady: 'bg-gold', slow: 'bg-down' },
  },
});

export function DemandBadge({ row }: DemandBadgeProps) {
  const { t } = useLocale();
  const level = getDemandLevel(row);
  if (!level) return null;

  return (
    <span
      data-slot="demand-badge"
      className="inline-flex items-center gap-1.5 whitespace-nowrap"
    >
      <span aria-hidden className={dot({ level })} />
      {t.demandLevels[level]}
    </span>
  );
}
