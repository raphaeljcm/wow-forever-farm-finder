import { useEffect, useRef } from 'react';

import { Button } from '@/components/button';
import { ItemDetails } from '@/components/item-details';
import { ItemIcon } from '@/components/item-icon';
import { ItemName } from '@/components/item-name';
import { PriceChange } from '@/components/price-change';
import { useLocale } from '@/hooks/use-locale';
import type { FarmRow } from '@/lib/filters';
import { formatMoney, formatNumber } from '@/lib/format';

interface ItemSheetProps {
  row: FarmRow;
  salesHours: number;
  updated: number | null;
  historyUrl: string;
  onClose: () => void;
}

/** Everything about one item, sliding up from the bottom of the screen. */
export function ItemSheet({
  row,
  salesHours,
  updated,
  historyUrl,
  onClose,
}: ItemSheetProps) {
  const { t } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    // Lets a tap outside close it, where the browser supports that.
    dialog.setAttribute('closedby', 'any');
    dialog.showModal();
  }, []);

  const stats = [
    [t.columns.price, formatMoney(row.price, t.tag)],
    [t.columns.min, formatMoney(row.min, t.tag)],
    [t.columns.vsWeek, <PriceChange key="change" value={row.vsWeek} />],
    [t.columns.soldPerDay, formatNumber(row.soldPerDay, t.tag)],
    [t.columns.listed, formatNumber(row.listed, t.tag)],
    [t.columns.farmValue, formatMoney(row.farmValue, t.tag)],
  ] as const;

  return (
    <dialog
      ref={dialogRef}
      data-slot="item-sheet"
      aria-labelledby="item-sheet-title"
      onClose={onClose}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-2xl translate-y-0 overflow-y-auto overscroll-contain rounded-t-2xl border border-b-0 border-border bg-card text-foreground transition-transform duration-200 backdrop:bg-black/60 motion-reduce:transition-none starting:translate-y-full"
    >
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-card px-3.5 py-3">
        <ItemIcon src={row.icon} size={40} />
        <h2
          id="item-sheet-title"
          className="min-w-0 flex-1 text-lg leading-snug font-semibold"
        >
          <ItemName row={row} />
        </h2>
        <form method="dialog">
          <Button
            type="submit"
            aria-label={t.close}
            title={t.close}
            className="size-10 rounded-full p-0 text-lg"
          >
            ×
          </Button>
        </form>
      </header>

      <dl className="grid grid-cols-3 gap-x-3 gap-y-4 px-3.5 py-4">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <ItemDetails
        row={row}
        salesHours={salesHours}
        updated={updated}
        historyUrl={historyUrl}
      />
    </dialog>
  );
}
