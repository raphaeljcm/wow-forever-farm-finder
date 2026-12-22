import { useSyncExternalStore } from 'react';

import { defaultFilters, type Filters } from '@/lib/filters';

const STORAGE_KEY = 'forever-farm:filters';

let current: Filters | undefined;
const listeners = new Set<() => void>();

function getFilters() {
  if (current) return current;
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? '{}',
    ) as Partial<Filters>;
    current = { ...defaultFilters, ...saved, search: '' };
  } catch {
    current = defaultFilters;
  }
  return current;
}

function updateFilters(changes: Partial<Filters>) {
  current = { ...getFilters(), ...changes };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage can be blocked; the filters still work for this visit.
  }
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Filters that survive a reload and are shared by both auction houses. */
export function useFilters() {
  const filters = useSyncExternalStore(
    subscribe,
    getFilters,
    () => defaultFilters,
  );
  return [filters, updateFilters] as const;
}
