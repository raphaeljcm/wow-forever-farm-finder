import { formatNumber } from './format.ts';
import type { ItemRow } from './types.ts';

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

/** Answers "are people actually buying this?" in a sentence or two. */
export function getDemandText(
  { soldPerDay, listed }: Pick<ItemRow, 'soldPerDay' | 'listed'>,
  salesHours: number,
) {
  if (soldPerDay === null) {
    return 'We’ll know whether people are buying this after the next hourly update.';
  }

  const hours = Math.max(1, Math.round(salesHours));
  if (soldPerDay === 0) {
    return `No sales seen in the last ${count(hours, 'hour')}, with ${formatNumber(listed)} listed. It could be hard to sell.`;
  }

  const days = listed / soldPerDay;
  const wait =
    days < 1 ? 'less than a day' : `about ${count(Math.round(days), 'day')}`;
  return `About ${formatNumber(soldPerDay)} sell per day. At that pace, the ${formatNumber(listed)} listed now would sell in ${wait}.`;
}
