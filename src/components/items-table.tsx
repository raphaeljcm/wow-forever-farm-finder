import { tv } from 'tailwind-variants';

import { categoryLabels, type FarmRow, type SortKey } from '@/lib/filters';
import { formatChange, formatMoney, formatNumber } from '@/lib/format';

interface ItemsTableProps {
  rows: FarmRow[];
  cut: number;
  sort: SortKey;
  direction: 'asc' | 'desc';
  onSort: (key: SortKey) => void;
}

const columns: [SortKey, string][] = [
  ['name', 'Item'],
  ['category', 'Type'],
  ['farmValue', 'Farm value'],
  ['price', 'Price each'],
  ['min', 'Cheapest'],
  ['soldPerDay', 'Sold per day'],
  ['listed', 'Listed'],
  ['vsWeek', 'vs. week'],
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
}: ItemsTableProps) {
  return (
    <div
      data-slot="items-table"
      className="overflow-x-auto rounded-lg border border-border bg-card"
    >
      <table className="w-full min-w-[820px] border-collapse">
        <thead>
          <tr className="border-b border-border">
            {columns.map(([key, label]) => {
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
                    {label}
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
          {rows.map(row => (
            <tr key={row.id}>
              <td className={cell({ text: true })}>
                <span className={qualityColors[row.quality]}>{row.name}</span>
                {row.vendorPrice > 0 &&
                  row.vendorPrice >= row.price * (1 - cut) && (
                    <span className="ml-2 text-xs text-down">
                      vendor pays more
                    </span>
                  )}
              </td>
              <td className={cell({ text: true, className: 'text-muted' })}>
                {categoryLabels[row.category]}
              </td>
              <td className={cell({ className: 'font-semibold text-gold' })}>
                {formatMoney(row.farmValue)}
              </td>
              <td className={cell()}>{formatMoney(row.price)}</td>
              <td className={cell()}>{formatMoney(row.min)}</td>
              <td className={cell()}>{formatNumber(row.soldPerDay)}</td>
              <td className={cell()}>{formatNumber(row.listed)}</td>
              <td className={cell({ className: getChangeColor(row.vsWeek) })}>
                {formatChange(row.vsWeek)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
