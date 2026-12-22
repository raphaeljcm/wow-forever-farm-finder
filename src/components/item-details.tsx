import { useState } from 'react';

import { HistoryChart } from '@/components/history-chart';
import { useLocale } from '@/hooks/use-locale';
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

export function ItemDetails({
  row,
  salesHours,
  updated,
  historyUrl,
}: ItemDetailsProps) {
  const { t } = useLocale();
  const [hovered, setHovered] = useState<number | null>(null);
  const history = useItemHistory(
    `${historyUrl}-${row.category}.json`,
    row.id,
    updated,
  );

  return (
    <div data-slot="item-details" className="space-y-4 px-3.5 pt-1 pb-5">
      <p className="max-w-prose">{getDemandText(row, salesHours, t)}</p>

      {history.status === 'loading' && (
        <p className="text-muted">{t.historyLoading}</p>
      )}
      {history.status === 'failed' && (
        <p className="text-muted">{t.historyFailed}</p>
      )}
      {history.status === 'ready' && history.entries.length < MIN_POINTS && (
        <p className="text-muted">{t.historyEmpty(history.bucketHours)}</p>
      )}
      {history.status === 'ready' && history.entries.length >= MIN_POINTS && (
        <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
          <HistoryChart
            title={t.columns.price}
            type="line"
            summary={t.priceNow(formatMoney(row.price, t.tag))}
            points={history.entries.map(({ start, price }) => ({
              start,
              value: price,
            }))}
            bucketHours={history.bucketHours}
            format={value =>
              value === null ? t.notListed : formatMoney(value, t.tag)
            }
            hovered={hovered}
            onHover={setHovered}
          />
          <HistoryChart
            title={t.columns.soldPerDay}
            type="bar"
            summary={t.soldOnAverage(formatNumber(row.soldPerDay, t.tag))}
            points={history.entries.map(({ start, soldPerDay }) => ({
              start,
              value: soldPerDay,
            }))}
            bucketHours={history.bucketHours}
            format={value => formatNumber(value, t.tag)}
            hovered={hovered}
            onHover={setHovered}
          />
        </div>
      )}
    </div>
  );
}
