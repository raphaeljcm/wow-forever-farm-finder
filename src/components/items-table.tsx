import { Fragment, useState } from 'react';
import { tv } from 'tailwind-variants';

import { ItemIcon } from '@/components/item-icon';
import { ItemDetails } from '@/components/item-details';
import { useLocale } from '@/hooks/use-locale';
import type { FarmRow, SortKey } from '@/lib/filters';
import { formatChange, formatMoney, formatNumber } from '@/lib/format';

interface ItemsTableProps {
  rows: FarmRow[];
  cut: number;
  sort: SortKey;
  direction: 'asc' | 'desc';
  onSort: (key: SortKey) => void;
  salesHours: number;
  updated: number | null;
  historyUrl: string;
}

const columns: SortKey[] = [
  'name',
  'category',
  'farmValue',
  'price',
  'min',
  'soldPerDay',
  'listed',
  'vsWeek',
];

const cell = tv({
  base: 'px-3.5 py-2 text-right whitespace-nowrap tabular-nums',
  variants: { text: { true: 'text-left' } },
});

const qualityColors: Record<string, string> = {
  UNCOMMON: 'text-uncommon',
  RARE: 'text-rare',
  EPIC: 'text-epic',
  LEGENDARY: 'text-legendary',
};

function getChangeColor(change: number | null) {
  if (!change) return undefined;
  return change > 0 ? 'text-up' : 'text-down';
}

export function ItemsTable({
  rows,
  cut,
  sort,
  direction,
  onSort,
  salesHours,
  updated,
  historyUrl,
}: ItemsTableProps) {
  const { t } = useLocale();
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <div
      data-slot="items-table"
      className="@container overflow-x-auto rounded-lg border border-border bg-card"
    >
      <table className="w-full min-w-[820px] border-collapse">
        <thead>
          <tr className="border-b border-border">
            {columns.map(key => {
              const isSorted = sort === key;
              const order = direction === 'asc' ? 'ascending' : 'descending';
              return (
                <th
                  key={key}
                  scope="col"
                  aria-sort={isSorted ? order : undefined}
                  className={cell({
                    text: key === 'name' || key === 'category',
                  })}
                >
                  <button
                    type="button"
                    data-active={isSorted || undefined}
                    className="text-[13px] font-medium text-muted focus-visible:outline-2 focus-visible:outline-accent data-active:font-semibold data-active:text-foreground"
                    onClick={() => onSort(key)}
                  >
                    {t.columns[key]}
                    {isSorted && (
                      <span aria-hidden>
                        {direction === 'asc' ? ' ↑' : ' ↓'}
                      </span>
                    )}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(row => {
            const isOpen = row.id === openId;
            return (
              <Fragment key={row.id}>
                <tr
                  data-open={isOpen || undefined}
                  className="relative hover:bg-background data-open:border-b-0"
                >
                  <td className={cell({ text: true })}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
                      onClick={() => setOpenId(isOpen ? null : row.id)}
                    >
                      <span
                        aria-hidden
                        data-open={isOpen || undefined}
                        className="mr-2 inline-block text-xs text-muted data-open:rotate-90"
                      >
                        ▶
                      </span>
                      <ItemIcon src={row.icon} className="mr-2.5" />
                      <span className={qualityColors[row.quality]}>
                        {row.name}
                      </span>
                    </button>
                    {row.vendorPrice > 0 &&
                      row.vendorPrice >= row.price * (1 - cut) && (
                        <span className="ml-2 text-xs text-down">
                          {t.vendorPaysMore}
                        </span>
                      )}
                  </td>
                  <td className={cell({ text: true, className: 'text-muted' })}>
                    {t.categories[row.category]}
                  </td>
                  <td
                    className={cell({ className: 'font-semibold text-gold' })}
                  >
                    {formatMoney(row.farmValue, t.tag)}
                  </td>
                  <td className={cell()}>{formatMoney(row.price, t.tag)}</td>
                  <td className={cell()}>{formatMoney(row.min, t.tag)}</td>
                  <td className={cell()}>
                    {formatNumber(row.soldPerDay, t.tag)}
                  </td>
                  <td className={cell()}>{formatNumber(row.listed, t.tag)}</td>
                  <td
                    className={cell({ className: getChangeColor(row.vsWeek) })}
                  >
                    {formatChange(row.vsWeek)}
                  </td>
                </tr>
                {isOpen && (
                  <tr className="border-t-0">
                    <td colSpan={columns.length} className="p-0">
                      <div className="sticky left-0 w-[100cqw]">
                        <ItemDetails
                          row={row}
                          salesHours={salesHours}
                          updated={updated}
                          historyUrl={historyUrl}
                        />
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
