/** Realistic selling price: average of the cheapest 15% of units, so one silly lowball or a wall of dreamers does not set it. */
export function summarize(auctions) {
  const by = new Map();
  for (const a of auctions) { if (!by.has(a.item)) by.set(a.item, []); by.get(a.item).push(a); }
  const out = new Map();
  for (const [item, list] of by) {
    list.sort((a, b) => a.price - b.price);
    const listed = list.reduce((s, a) => s + a.qty, 0);
    const take = Math.max(1, Math.ceil(listed * 0.15));
    let left = take, sum = 0;
    for (const a of list) { const n = Math.min(left, a.qty); sum += n * a.price; left -= n; if (!left) break; }
    out.set(item, { min: list[0].price, price: Math.round(sum / take), listed });
  }
  return out;
}
const minHoursLeft = { SHORT: 0, MEDIUM: 0.5, LONG: 2, VERY_LONG: 12 };
export const MAX_GAP_HOURS = 6;
/**
 * Units probably sold between two snapshots. A vanished listing counts only if it could not
 * have expired yet, and only if it was priced near the market: overpriced ones were most likely cancelled.
 */
export function estimateSales(prev, next, hours) {
  const now = new Map(next.map(a => [a.id, a]));
  const market = summarize(prev), sold = new Map();
  for (const a of prev) {
    if (a.price > market.get(a.item).price * 1.25) continue;
    const still = now.get(a.id);
    let n = 0;
    if (still) n = Math.max(0, a.qty - still.qty);
    else if ((minHoursLeft[a.left] ?? 0) >= hours) n = a.qty;
    if (n) sold.set(a.item, (sold.get(a.item) ?? 0) + n);
  }
  return sold;
}
