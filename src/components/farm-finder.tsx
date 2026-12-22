'use client';

import { useMemo } from 'react';

import { FilterBar } from '@/components/filter-bar';
import { ItemsTable } from '@/components/items-table';
import { Note } from '@/components/note';
import { useFilters } from '@/hooks/use-filters';
import { useHouseData } from '@/hooks/use-house-data';
import { applyFilters, type SortKey } from '@/lib/filters';
import type { HouseData } from '@/lib/types';

interface FarmFinderProps {
  initialData: HouseData;
  cut: number;
  dataUrl: string;
  historyUrl: string;
}

const HOUR = 3_600_000;
const MAX_ROWS = 300;
const STALE_HOURS = 4;
const STEADY_SALES_HOURS = 12;

function getNotes(data: HouseData, checkedAt: number | null) {
  if (data.updated === null) return ['No prices yet.'];

  const notes = [];
  const age = checkedAt ? (checkedAt - data.updated) / HOUR : 0;
  if (data.demo) {
    notes.push(
      'Demo numbers. These prices are invented, so don’t farm by them.',
    );
  }
  if (age > STALE_HOURS) {
    notes.push(
      `These prices are ${Math.round(age)} hours old. The hourly update may have stopped.`,
    );
  }
  if (data.salesHours === 0) {
    notes.push(
      'Sales aren’t known until the second update, about an hour after the first. Until then, farm value leans on how many are listed.',
    );
  } else if (data.salesHours < STEADY_SALES_HOURS) {
    notes.push(
      `Sales are based on only ${Math.max(1, Math.round(data.salesHours))} h so far. They get steadier after a day.`,
    );
  }
  return notes;
}

function formatUpdated(updated: number, isInBrowser: boolean) {
  const date = new Date(updated);
  // The built page can't know the visitor's time zone.
  if (!isInBrowser) {
    return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  }
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function getCountText(count: number) {
  if (count === 0) return 'Nothing matches these filters.';
  const total = `${count.toLocaleString('en-US')} items`;
  return count > MAX_ROWS ? `${total}, showing the first ${MAX_ROWS}` : total;
}

export function FarmFinder({
  initialData,
  cut,
  dataUrl,
  historyUrl,
}: FarmFinderProps) {
  const { data, checkedAt } = useHouseData(dataUrl, initialData);
  const [filters, updateFilters] = useFilters();
  const rows = useMemo(
    () => applyFilters(data.rows, filters, cut),
    [data.rows, filters, cut],
  );

  function handleSort(sort: SortKey) {
    if (sort === filters.sort) {
      updateFilters({
        direction: filters.direction === 'asc' ? 'desc' : 'asc',
      });
      return;
    }
    const isText = sort === 'name' || sort === 'category';
    updateFilters({ sort, direction: isText ? 'asc' : 'desc' });
  }

  return (
    <div data-slot="farm-finder" className="mt-1 space-y-4">
      {data.updated !== null && (
        <p className="text-muted">
          Prices from {formatUpdated(data.updated, checkedAt !== null)}
        </p>
      )}
      {getNotes(data, checkedAt).map(note => (
        <Note key={note}>{note}</Note>
      ))}

      <FilterBar filters={filters} onChange={updateFilters} />
      <ItemsTable
        rows={rows.slice(0, MAX_ROWS)}
        cut={cut}
        sort={filters.sort}
        direction={filters.direction}
        onSort={handleSort}
        salesHours={data.salesHours}
        updated={data.updated}
        historyUrl={historyUrl}
      />
      {data.updated !== null && (
        <p className="text-muted" aria-live="polite">
          {getCountText(rows.length)}
        </p>
      )}
    </div>
  );
}
