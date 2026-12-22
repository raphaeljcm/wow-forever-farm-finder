import { useEffect, useState } from 'react';

import type { HouseData } from '@/lib/types';

const REFRESH_INTERVAL = 10 * 60_000;

interface Loaded {
  data: HouseData;
  /** Null until the full list has loaded in the browser. */
  checkedAt: number | null;
}

/** Starts from the built page, then loads every item and keeps it fresh. */
export function useHouseData(url: string, initialData: HouseData) {
  const [loaded, setLoaded] = useState<Loaded>({
    data: initialData,
    checkedAt: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(url, {
          cache: 'no-cache',
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as HouseData;
        setLoaded({ data, checkedAt: Date.now() });
      } catch {
        // Offline or navigating away: keep what is on screen.
      }
    }

    void load();
    const interval = setInterval(load, REFRESH_INTERVAL);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [url]);

  return loaded;
}
