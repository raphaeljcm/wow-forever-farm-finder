// Everything remembered between hourly runs, in one small compressed file.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { summarize, estimateSales, MAX_GAP_HOURS } from './market.js';
import { categorize, known } from './categories.js';
const H = 3600e3, DAY = 24 * H;
export const SALES_WINDOW = 72 * H;

export const emptyState = () => ({ v: 1, demo: false, houses: {}, items: {} });
export function loadState(file) {
  try { return JSON.parse(gunzipSync(readFileSync(file))); }
  catch (e) { if (e.code === 'ENOENT') return emptyState(); throw e; }
}
export function saveState(file, state) {
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, gzipSync(JSON.stringify(state)));
}

/** house = { ts, live, steps: [{ts, hours, sold}], days: {"2026-12-22": {item: [sum, count]}} } */
export function addSnapshot(state, houseId, { ts, auctions }) {
  const h = state.houses[houseId] ??= { ts: null, live: [], steps: [], days: {} };
  if (h.ts && ts <= h.ts) return false;
  const hours = h.ts ? (ts - h.ts) / H : null;
  if (hours && hours <= MAX_GAP_HOURS) {
    const prev = h.live.map(([id, item, qty, price, left]) => ({ id, item, qty, price, left }));
    h.steps.push({ ts, hours, sold: Object.fromEntries(estimateSales(prev, auctions, hours)) });
  }
  h.steps = h.steps.filter(s => s.ts > ts - SALES_WINDOW);
  const day = h.days[new Date(ts).toISOString().slice(0, 10)] ??= {};
  for (const [item, s] of summarize(auctions)) { const d = day[item] ??= [0, 0]; d[0] += s.price; d[1]++; }
  const oldest = new Date(ts - 7 * DAY).toISOString().slice(0, 10);
  for (const k of Object.keys(h.days)) if (k < oldest) delete h.days[k];
  h.live = auctions.map(a => [a.id, a.item, a.qty, a.price, a.left]);
  h.ts = ts;
  return true;
}

/** Items to look up: new ones, unnamed ones weekly, and everything else about monthly. */
export function itemsToLookUp(state, now = Date.now()) {
  const ids = new Set();
  for (const h of Object.values(state.houses)) for (const a of h.live) {
    const i = state.items[a[1]];
    if (!i || now - i.checked > (i.name ? 25 : 7) * DAY) ids.add(a[1]);
  }
  return [...ids];
}

export function houseTable(state, houseId) {
  const h = state.houses[houseId];
  if (!h?.ts) return { updated: null, salesHours: 0, rows: [] };
  const salesHours = h.steps.reduce((n, s) => n + s.hours, 0);
  const sold = {};
  for (const s of h.steps) for (const [item, n] of Object.entries(s.sold)) sold[item] = (sold[item] ?? 0) + n;
  const today = new Date(h.ts).toISOString().slice(0, 10);
  const past = Object.entries(h.days).filter(([d]) => d < today).map(([, d]) => d);
  const auctions = h.live.map(([id, item, qty, price]) => ({ id, item, qty, price }));
  const rows = [...summarize(auctions)].map(([id, s]) => {
    const i = state.items[id] ?? {};
    let sum = 0, n = 0;
    for (const d of past) if (d[id]) { sum += d[id][0]; n += d[id][1]; }
    return {
      id, name: i.name ?? known.get(id)?.name ?? `Item ${id}`, quality: i.quality ?? 'COMMON', cat: categorize(id, i.cls, i.sub),
      min: s.min, price: s.price, listed: s.listed, vendor: i.vendor ?? 0,
      soldPerDay: salesHours ? Math.round((sold[id] ?? 0) / salesHours * 240) / 10 : null,
      vsWeek: n ? Math.round((s.price / (sum / n) - 1) * 100) / 100 : null,
    };
  });
  return { updated: h.ts, salesHours, rows };
}
