import { useState } from 'react';

import { HistoryChart } from '@/components/history-chart';
import { useItemHistory } from '@/hooks/use-item-history';
import { getDemandText } from '@/lib/demand';
import { formatMoney, formatNumber } from '@/lib/format';
import type { ItemRow } from '@/lib/types';

interface ItemDetailsProps {
  row: ItemRow;
  salesHours: number;
  updated: number | null;
  historyUrl: string;
}

const MIN_POINTS = 2;

const formatPrice = (value: number | null) =>
  value === null ? 'Not listed' : formatMoney(value);

export function ItemDetails({
  row,
  salesHours,
  updated,
  historyUrl,
}: ItemDetailsProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const history = useItemHistory(
    `${historyUrl}-${row.category}.json`,
    row.id,
    updated,
  );

  return (
    <div data-slot="item-details" className="space-y-4 px-3.5 pt-1 pb-5">
      <p className="max-w-prose">{getDemandText(row, salesHours)}</p>

      {history.status === 'loading' && (
        <p className="text-muted">Loading the past week…</p>
      )}
      {history.status === 'failed' && (
        <p className="text-muted">
          The past week didn’t load. Close this item and open it again.
        </p>
      )}
      {history.status === 'ready' && history.entries.length < MIN_POINTS && (
        <p className="text-muted">
          The graphs start once there’s more history. They gain a point every{' '}
          {history.bucketHours} hours and show the past week.
        </p>
      )}
      {history.status === 'ready' && history.entries.length >= MIN_POINTS && (
        <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
          <HistoryChart
            title="Price each"
            type="line"
            summary={`${formatMoney(row.price)} now`}
            points={history.entries.map(({ start, price }) => ({
              start,
              value: price,
            }))}
            bucketHours={history.bucketHours}
            format={formatPrice}
            hovered={hovered}
            onHover={setHovered}
          />
          <HistoryChart
            title="Sold per day"
            type="bar"
            summary={`${formatNumber(row.soldPerDay)} on average`}
            points={history.entries.map(({ start, soldPerDay }) => ({
              start,
              value: soldPerDay,
            }))}
            bucketHours={history.bucketHours}
            format={formatNumber}
            hovered={hovered}
            onHover={setHovered}
          />
        </div>
      )}
    </div>
  );
}
