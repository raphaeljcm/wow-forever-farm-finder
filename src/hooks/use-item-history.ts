import { useEffect, useState } from 'react';

import type { History } from '@/lib/types';

export interface HistoryEntry {
  start: number;
  price: number | null;
  /** Null when sales could not be estimated in these hours. */
  soldPerDay: number | null;
}

type ItemHistory =
  | { status: 'loading' | 'failed' }
  | { status: 'ready'; bucketHours: number; entries: HistoryEntry[] };

function toEntries({ buckets, items }: History, itemId: number) {
  const points = items[itemId] ?? [];
  return buckets.map(({ start, hours }, index): HistoryEntry => {
    const [price = null, , sold = 0] = points[index] ?? [];
    return {
      start,
      price,
      soldPerDay: hours > 0 ? (sold / hours) * 24 : null,
    };
  });
}

/** Loads the past week of one item. `updated` reloads it with new prices. */
export function useItemHistory(
  url: string,
  itemId: number,
  updated: number | null,
) {
  const [history, setHistory] = useState<ItemHistory>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`${url}?updated=${updated}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as History;
        setHistory({
          status: 'ready',
          bucketHours: data.bucketHours,
          entries: toEntries(data, itemId),
        });
      } catch {
        if (!controller.signal.aborted) setHistory({ status: 'failed' });
      }
    }

    void load();
    return () => controller.abort();
  }, [url, itemId, updated]);

  return history;
}
