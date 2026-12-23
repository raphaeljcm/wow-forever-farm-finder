'use client';

import { useMemo } from 'react';

import { CategoryFilter } from '@/components/category-filter';
import { FilterBar } from '@/components/filter-bar';
import { ItemCards } from '@/components/item-cards';
import { ItemsTable } from '@/components/items-table';
import { SortSelect } from '@/components/sort-select';
import { Note } from '@/components/note';
import { useFilters } from '@/hooks/use-filters';
import { useHouseData } from '@/hooks/use-house-data';
import { useLocale } from '@/hooks/use-locale';
import { useMediaQuery } from '@/hooks/use-media-query';
import { applyFilters, type SortKey } from '@/lib/filters';
import type { Messages } from '@/lib/messages/en';
import type { HouseData } from '@/lib/types';

interface FarmFinderProps {
  initialData: HouseData;
  cut: number;
  dataUrl: string;
  historyUrl: string;
}

const DESKTOP = '(min-width: 64rem)';
const HOUR = 3_600_000;
const MAX_ROWS = 300;
const STALE_HOURS = 4;
const STEADY_SALES_HOURS = 12;

function getNotes(data: HouseData, checkedAt: number | null, t: Messages) {
  if (data.updated === null) return [t.noPrices];

  const notes = [];
  const age = checkedAt ? (checkedAt - data.updated) / HOUR : 0;
  if (data.demo) notes.push(t.demo);
  if (age > STALE_HOURS) notes.push(t.stale(Math.round(age)));
  if (data.salesHours === 0) {
    notes.push(t.salesUnknown);
  } else if (data.salesHours < STEADY_SALES_HOURS) {
    notes.push(t.salesEarly(Math.max(1, Math.round(data.salesHours))));
  }
  return notes;
}

function formatUpdated(updated: number, isInBrowser: boolean, tag: string) {
  const date = new Date(updated);
  // The built page can't know the visitor's time zone.
  if (!isInBrowser) {
    return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  }
  return date.toLocaleString(tag, { dateStyle: 'medium', timeStyle: 'short' });
}

function getCountText(count: number, t: Messages) {
  if (count === 0) return t.noMatches;
  if (count > MAX_ROWS) return t.itemCountLimited(count, MAX_ROWS);
  return t.itemCount(count);
}

export function FarmFinder({
  initialData,
  cut,
  dataUrl,
  historyUrl,
}: FarmFinderProps) {
  const { data, checkedAt } = useHouseData(dataUrl, initialData);
  const { locale, t } = useLocale();
  const [filters, updateFilters] = useFilters();
  // Null in the built page: it holds both layouts and CSS hides one.
  const isDesktop = useMediaQuery(DESKTOP);
  const rows = useMemo(
    () => applyFilters(data.rows, filters, cut, locale),
    [data.rows, filters, cut, locale],
  );

  const visibleRows = rows.slice(0, MAX_ROWS);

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
          {t.pricesFrom(formatUpdated(data.updated, checkedAt !== null, t.tag))}
        </p>
      )}
      {getNotes(data, checkedAt, t).map(note => (
        <Note key={note}>{note}</Note>
      ))}

      <CategoryFilter
        value={filters.category}
        onChange={category => updateFilters({ category })}
      />
      <FilterBar filters={filters} onChange={updateFilters} />

      {isDesktop !== false && (
        <div className="max-lg:hidden">
          <ItemsTable
            rows={visibleRows}
            cut={cut}
            sort={filters.sort}
            direction={filters.direction}
            onSort={handleSort}
            salesHours={data.salesHours}
            updated={data.updated}
            historyUrl={historyUrl}
          />
        </div>
      )}
      {isDesktop !== true && (
        <div className="space-y-3 lg:hidden">
          <SortSelect
            sort={filters.sort}
            direction={filters.direction}
            onSort={handleSort}
          />
          <ItemCards
            rows={visibleRows}
            cut={cut}
            salesHours={data.salesHours}
            updated={data.updated}
            historyUrl={historyUrl}
          />
        </div>
      )}
      {data.updated !== null && (
        <p className="text-muted" aria-live="polite">
          {getCountText(rows.length, t)}
        </p>
      )}
    </div>
  );
}
