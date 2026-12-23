import { tv } from 'tailwind-variants';

import { formatChange } from '@/lib/format';

interface PriceChangeProps {
  value: number | null;
}

const priceChange = tv({
  variants: {
    trend: { up: 'text-up', down: 'text-down', flat: '' },
  },
});

function getTrend(value: number | null) {
  if (!value) return 'flat';
  return value > 0 ? 'up' : 'down';
}

export function PriceChange({ value }: PriceChangeProps) {
  return (
    <span
      data-slot="price-change"
      className={priceChange({ trend: getTrend(value) })}
    >
      {formatChange(value)}
    </span>
  );
}
