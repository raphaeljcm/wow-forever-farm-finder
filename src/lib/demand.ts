import type { Messages } from './messages/en.ts';
import type { ItemRow } from './types.ts';

export type DemandLevel = 'fast' | 'steady' | 'slow';

/** How quickly everything listed now would sell. Null while unknown. */
export function getDemandLevel({
  soldPerDay,
  listed,
}: Pick<ItemRow, 'soldPerDay' | 'listed'>): DemandLevel | null {
  if (soldPerDay === null) return null;
  const days = soldPerDay === 0 ? Infinity : listed / soldPerDay;
  if (days <= 1) return 'fast';
  return days <= 5 ? 'steady' : 'slow';
}

/** Answers "are people actually buying this?" in a sentence or two. */
export function getDemandText(
  { soldPerDay, listed }: Pick<ItemRow, 'soldPerDay' | 'listed'>,
  salesHours: number,
  t: Messages,
) {
  if (soldPerDay === null) return t.demandUnknown;
  if (soldPerDay === 0) {
    return t.noDemand(Math.max(1, Math.round(salesHours)), listed);
  }
  return t.demand(soldPerDay, listed, listed / soldPerDay);
}
