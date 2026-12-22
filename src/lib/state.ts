// Everything remembered between hourly runs, in one small compressed file.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';

import { categorize, knownItems } from './categories.ts';
import { estimateSales, MAX_GAP_HOURS, summarize } from './market.ts';
import type { Auction, HouseData, ItemInfo, Snapshot } from './types.ts';

type StoredAuction = [
  id: number,
  item: number,
  quantity: number,
  price: number,
  timeLeft: string,
];

interface HouseState {
  ts: number;
  live: StoredAuction[];
  /** Estimated sales between consecutive snapshots. */
  steps: { ts: number; hours: number; sold: Record<string, number> }[];
  /** Price sum and count per item, per UTC day. */
  days: Record<string, Record<string, [sum: number, count: number]>>;
}

export interface State {
  demo: boolean;
  houses: Record<string, HouseState>;
  items: Record<string, Partial<ItemInfo> & { checked: number }>;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const SALES_WINDOW = 3 * DAY;
const PRICE_WINDOW = 7 * DAY;

const file = path.join(process.cwd(), 'state', 'state.json.gz');

const toDay = (ts: number) => new Date(ts).toISOString().slice(0, 10);

export const createState = (demo = false): State => ({
  demo,
  houses: {},
  items: {},
});

export function loadState(): State {
  try {
    return JSON.parse(gunzipSync(readFileSync(file)).toString()) as State;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return createState();
    }
    throw error;
  }
}

export function saveState(state: State) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, gzipSync(JSON.stringify(state)));
}

const pack = (a: Auction): StoredAuction => [
  a.id,
  a.item,
  a.quantity,
  a.price,
  a.timeLeft,
];

const unpack = ([
  id,
  item,
  quantity,
  price,
  timeLeft,
]: StoredAuction): Auction => ({ id, item, quantity, price, timeLeft });

/** Returns false when the snapshot is not newer than the saved one. */
export function addSnapshot(
  state: State,
  houseId: number,
  { ts, auctions }: Snapshot,
) {
  const house = state.houses[houseId];
  if (house && ts <= house.ts) return false;

  const steps = house?.steps ?? [];
  if (house) {
    const hours = (ts - house.ts) / HOUR;
    if (hours <= MAX_GAP_HOURS) {
      const sold = estimateSales(house.live.map(unpack), auctions, hours);
      steps.push({ ts, hours, sold: Object.fromEntries(sold) });
    }
  }

  const days = house?.days ?? {};
  const today = (days[toDay(ts)] ??= {});
  for (const [item, { price }] of summarize(auctions)) {
    const [sum, count] = today[item] ?? [0, 0];
    today[item] = [sum + price, count + 1];
  }

  const oldestDay = toDay(ts - PRICE_WINDOW);
  state.houses[houseId] = {
    ts,
    live: auctions.map(pack),
    steps: steps.filter(step => step.ts > ts - SALES_WINDOW),
    days: Object.fromEntries(
      Object.entries(days).filter(([day]) => day >= oldestDay),
    ),
  };
  return true;
}

/** New items, plus unnamed ones weekly and the rest about monthly. */
export function getItemsToLookUp(state: State, now = Date.now()) {
  const listed = new Set(
    Object.values(state.houses).flatMap(house => house.live.map(a => a[1])),
  );
  return [...listed].filter(id => {
    const item = state.items[id];
    return !item || now - item.checked > (item.name ? 25 : 7) * DAY;
  });
}

export function getHouseData(state: State, houseId: number): HouseData {
  const house = state.houses[houseId];
  if (!house) {
    return { demo: state.demo, updated: null, salesHours: 0, rows: [] };
  }

  const salesHours = house.steps.reduce((sum, step) => sum + step.hours, 0);
  const sold: Record<string, number> = {};
  for (const step of house.steps) {
    for (const [item, units] of Object.entries(step.sold)) {
      sold[item] = (sold[item] ?? 0) + units;
    }
  }

  const today = toDay(house.ts);
  const pastDays = Object.entries(house.days)
    .filter(([day]) => day < today)
    .map(([, prices]) => prices);

  const rows = [...summarize(house.live.map(unpack))].map(([id, summary]) => {
    const item = state.items[id];
    const past = pastDays.flatMap(prices => (prices[id] ? [prices[id]] : []));
    const count = past.reduce((n, day) => n + day[1], 0);
    const average = past.reduce((n, day) => n + day[0], 0) / count;

    return {
      id,
      name: item?.name ?? knownItems.get(id)?.name ?? `Item ${id}`,
      quality: item?.quality ?? 'COMMON',
      category: categorize(id, item?.classId, item?.subclassId),
      vendorPrice: item?.vendorPrice ?? 0,
      soldPerDay: salesHours
        ? Math.round(((sold[id] ?? 0) / salesHours) * 240) / 10
        : null,
      vsWeek: count
        ? Math.round((summary.price / average - 1) * 100) / 100
        : null,
      ...summary,
    };
  });

  return { demo: state.demo, updated: house.ts, salesHours, rows };
}
