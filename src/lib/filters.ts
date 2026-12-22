import type { Category, ItemRow } from './types.ts';

export type CategoryFilter = Category | 'gathering' | 'all';

export type SortKey =
  | 'name'
  | 'category'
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

export const categoryLabels: Record<CategoryFilter, string> = {
  gathering: 'All gathering',
  skinning: 'Skinning',
  herbalism: 'Herbalism',
  mining: 'Mining',
  cloth: 'Tailoring cloth',
  fishing: 'Fishing',
  enchanting: 'Enchanting',
  elemental: 'Elemental',
  crafted: 'Crafted materials',
  materials: 'Other materials',
  weapons: 'Weapons',
  armor: 'Armor',
  recipes: 'Recipes',
  consumables: 'Consumables',
  other: 'Other',
  all: 'Everything',
};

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

export function applyFilters(
  rows: ItemRow[],
  filters: Filters,
  cut: number,
): FarmRow[] {
  const search = filters.search.trim().toLowerCase();
  const units = Math.max(1, Number(filters.units) || 1);
  const minSold = Math.max(0, Number(filters.minSold) || 0);

  return rows
    .filter(
      row =>
        matchesCategory(row, filters.category) &&
        row.name.toLowerCase().includes(search) &&
        (row.soldPerDay ?? 0) >= minSold,
    )
    .map(row => ({ ...row, farmValue: getFarmValue(row, cut, units) }))
    .sort((a, b) => compare(a, b, filters));
}
