import { twMerge } from 'tailwind-merge';

import type { ItemRow } from '@/lib/types';

interface ItemNameProps {
  row: Pick<ItemRow, 'name' | 'quality'>;
  className?: string;
}

const qualityColors: Record<string, string> = {
  UNCOMMON: 'text-uncommon',
  RARE: 'text-rare',
  EPIC: 'text-epic',
  LEGENDARY: 'text-legendary',
};

export function ItemName({ row, className }: ItemNameProps) {
  return (
    <span
      data-slot="item-name"
      className={twMerge(qualityColors[row.quality], className)}
    >
      {row.name}
    </span>
  );
}
