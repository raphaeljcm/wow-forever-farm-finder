import type { Messages } from './messages/en.ts';
import type { ItemRow } from './types.ts';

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
