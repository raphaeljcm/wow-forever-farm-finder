import type { Auction } from './types.ts';

export interface Summary {
  min: number;
  price: number;
  listed: number;
}

/** Sales are not estimated across longer gaps between snapshots. */
export const MAX_GAP_HOURS = 6;

const CHEAPEST_SHARE = 0.15;
const CANCELLED_ABOVE = 1.25;

const minHoursLeft: Record<string, number> = {
  SHORT: 0,
  MEDIUM: 0.5,
  LONG: 2,
  VERY_LONG: 12,
};

/**
 * Summarizes each item. The price is the average of the cheapest 15% of units,
 * so a single lowball or a wall of overpriced listings does not set it.
 */
export function summarize(auctions: Auction[]) {
  const summaries = new Map<number, Summary>();

  for (const [item, list] of Map.groupBy(auctions, a => a.item)) {
    list.sort((a, b) => a.price - b.price);
    const listed = list.reduce((sum, a) => sum + a.quantity, 0);
    const units = Math.max(1, Math.ceil(listed * CHEAPEST_SHARE));

    let remaining = units;
    let total = 0;
    for (const auction of list) {
      const taken = Math.min(remaining, auction.quantity);
      total += taken * auction.price;
      remaining -= taken;
      if (remaining === 0) break;
    }
    summaries.set(item, {
      min: list[0].price,
      price: Math.round(total / units),
      listed,
    });
  }

  return summaries;
}

/**
 * Units probably sold between two snapshots, by item. A vanished listing only
 * counts if it could not have expired yet and was priced near the market:
 * overpriced ones were most likely cancelled.
 */
export function estimateSales(
  previous: Auction[],
  next: Auction[],
  hours: number,
) {
  const remaining = new Map(next.map(a => [a.id, a.quantity]));
  const market = summarize(previous);
  const sold = new Map<number, number>();

  for (const auction of previous) {
    const marketPrice = market.get(auction.item)?.price ?? 0;
    if (auction.price > marketPrice * CANCELLED_ABOVE) continue;

    const left = remaining.get(auction.id);
    const couldHaveExpired = (minHoursLeft[auction.timeLeft] ?? 0) < hours;
    if (left === undefined && couldHaveExpired) continue;

    const units = Math.max(0, auction.quantity - (left ?? 0));
    if (units > 0) {
      sold.set(auction.item, (sold.get(auction.item) ?? 0) + units);
    }
  }

  return sold;
}
