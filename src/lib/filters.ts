import type { Category, ItemRow, Locale } from './types.ts';

export type CategoryFilter = Category | 'gathering' | 'all';

export type SortKey =
  | 'name'
  | 'category'
  | 'skill'
  | 'farmValue'
  | 'price'
  | 'min'
  | 'soldPerDay'
  | 'listed'
  | 'vsWeek';

export interface Filters {
  category: CategoryFilter;
  sort: SortKey;
  direction: 'asc' | 'desc';
  search: string;
  /** Kept as typed, so the inputs can be cleared while editing. */
  units: string;
  minSold: string;
}

export const sortKeys: SortKey[] = [
  'name',
  'category',
  'skill',
  'farmValue',
  'price',
  'min',
  'soldPerDay',
  'listed',
  'vsWeek',
];

export interface FarmRow extends ItemRow {
  farmValue: number;
}

export const defaultFilters: Filters = {
  category: 'gathering',
  sort: 'farmValue',
  direction: 'desc',
  search: '',
  units: '100',
  minSold: '0',
};

/** In the order they are shown. */
export const categoryFilters: CategoryFilter[] = [
  'gathering',
  'skinning',
  'herbalism',
  'mining',
  'cloth',
  'fishing',
  'enchanting',
  'elemental',
  'crafted',
  'materials',
  'weapons',
  'armor',
  'recipes',
  'consumables',
  'other',
  'all',
];

const gathering = new Set<Category>([
  'skinning',
  'herbalism',
  'mining',
  'cloth',
  'fishing',
  'enchanting',
  'elemental',
]);

/** You can realistically take only part of a day's sales. */
const MARKET_SHARE = 0.25;

export function matchesCategory(row: ItemRow, filter: CategoryFilter) {
  if (filter === 'all') return true;
  if (filter === 'gathering') return gathering.has(row.category);
  return row.category === filter;
}

/** What a batch could bring, in copper, after the auction house's cut. */
export function getFarmValue(row: ItemRow, cut: number, units: number) {
  const sellable = (row.soldPerDay ?? row.listed) * MARKET_SHARE;
  return row.price * (1 - cut) * Math.min(units, sellable);
}

/** Whether an NPC pays at least what a sale here would bring. */
export function isBetterAtVendor(row: ItemRow, cut: number) {
  return row.vendorPrice > 0 && row.vendorPrice >= row.price * (1 - cut);
}

function compare(
  a: FarmRow,
  b: FarmRow,
  { sort, direction }: Pick<Filters, 'sort' | 'direction'>,
) {
  const x = a[sort];
  const y = b[sort];
  // Unknown values go last in both directions.
  if (x === null || y === null) return Number(x === null) - Number(y === null);

  const order =
    typeof x === 'string' ? x.localeCompare(String(y)) : x - Number(y);
  return direction === 'asc' ? order : -order;
}

/** Lets "pocao" find "Poção". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Items can be found by their name in either language. */
function matchesSearch({ name, namePt }: ItemRow, search: string) {
  return (
    normalize(name).includes(search) ||
    (namePt !== null && normalize(namePt).includes(search))
  );
}

export function applyFilters(
  rows: ItemRow[],
  filters: Filters,
  cut: number,
  locale: Locale,
): FarmRow[] {
  const search = normalize(filters.search.trim());
  const units = Math.max(1, Number(filters.units) || 1);
  const minSold = Math.max(0, Number(filters.minSold) || 0);

  return rows
    .filter(
      row =>
        matchesCategory(row, filters.category) &&
        matchesSearch(row, search) &&
        (row.soldPerDay ?? 0) >= minSold,
    )
    .map(row => ({
      ...row,
      name: locale === 'pt' ? (row.namePt ?? row.name) : row.name,
      farmValue: getFarmValue(row, cut, units),
    }))
    .sort((a, b) => compare(a, b, filters));
}
