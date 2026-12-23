import { useState } from 'react';

import { DemandBadge } from '@/components/demand-badge';
import { ItemIcon } from '@/components/item-icon';
import { ItemName } from '@/components/item-name';
import { ItemSheet } from '@/components/item-sheet';
import { useLocale } from '@/hooks/use-locale';
import { isBetterAtVendor, type FarmRow } from '@/lib/filters';
import { formatMoney, formatSkill } from '@/lib/format';

interface ItemCardsProps {
  rows: FarmRow[];
  cut: number;
  salesHours: number;
  updated: number | null;
  historyUrl: string;
}

/** The phone version of the table: the essentials, with the rest one tap away. */
export function ItemCards({
  rows,
  cut,
  salesHours,
  updated,
  historyUrl,
}: ItemCardsProps) {
  const { t } = useLocale();
  const [openId, setOpenId] = useState<number | null>(null);
  const openRow = rows.find(row => row.id === openId);

  return (
    <>
      <ul data-slot="item-cards" className="space-y-2">
        {rows.map(row => (
          <li
            key={row.id}
            className="[contain-intrinsic-size:auto_76px] [content-visibility:auto]"
          >
            <button
              type="button"
              aria-haspopup="dialog"
              className="flex w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent active:bg-background"
              onClick={() => setOpenId(row.id)}
            >
              <ItemIcon src={row.icon} size={40} />
              <span className="min-w-0 flex-1">
                <ItemName row={row} className="line-clamp-2 leading-snug" />
                <span className="mt-0.5 flex flex-wrap gap-x-3 text-[13px] text-muted">
                  <span>
                    {t.categories[row.category]}
                    {row.skill !== null && ` ${formatSkill(row)}`}
                  </span>
                  {isBetterAtVendor(row, cut) ? (
                    <span className="text-down">{t.vendorPaysMore}</span>
                  ) : (
                    <DemandBadge row={row} />
                  )}
                </span>
              </span>
              <span className="shrink-0 text-right tabular-nums">
                <span className="block font-semibold text-gold">
                  {formatMoney(row.farmValue, t.tag)}
                </span>
                <span className="block text-[13px] text-muted">
                  {t.each(formatMoney(row.price, t.tag))}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {openRow && (
        <ItemSheet
          row={openRow}
          salesHours={salesHours}
          updated={updated}
          historyUrl={historyUrl}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
