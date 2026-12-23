// Everything remembered between hourly runs, in one small compressed file.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';

import { categorize, knownItems } from './categories.ts';
import { getSkill } from './skills.ts';
import { estimateSales, MAX_GAP_HOURS, summarize } from './market.ts';
import type {
  Auction,
  Category,
  History,
  HouseData,
  ItemInfo,
  Snapshot,
} from './types.ts';

type StoredAuction = [
  id: number,
  item: number,
  quantity: number,
  price: number,
  timeLeft: string,
];

type BucketItem = [
  priceSum: number,
  listedSum: number,
  snapshots: number,
  sold: number,
];

/** Four hours of snapshots, summed up. A week of these is the history. */
interface Bucket {
  start: number;
  /** Hours covered by sales estimates. */
  hours: number;
  items: Record<string, BucketItem>;
}

interface HouseState {
  ts: number;
  live: StoredAuction[];
  buckets: Bucket[];
}

export interface State {
  demo: boolean;
  houses: Record<string, HouseState>;
  items: Record<string, Partial<ItemInfo> & { checked: number }>;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const BUCKET_HOURS = 4;
const BUCKET = BUCKET_HOURS * HOUR;
const SALES_WINDOW = 3 * DAY;
const HISTORY_WINDOW = 7 * DAY;

const file = path.join(process.cwd(), 'state', 'state.json.gz');

export const createState = (demo = false): State => ({
  demo,
  houses: {},
  items: {},
});

let cached: { modified: number; state: State } | undefined;

export function loadState(): State {
  const modified = statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  if (modified === undefined) return createState();

  // The build reads this once per page and data file.
  if (cached?.modified !== modified) {
    const state = JSON.parse(
      gunzipSync(readFileSync(file)).toString(),
    ) as State;
    // Files saved before the history existed have no buckets.
    for (const house of Object.values(state.houses)) house.buckets ??= [];
    cached = { modified, state };
  }
  return cached.state;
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

  const start = Math.floor(ts / BUCKET) * BUCKET;
  const buckets = (house?.buckets ?? []).filter(
    bucket => bucket.start > ts - HISTORY_WINDOW,
  );
  let bucket = buckets.at(-1);
  if (bucket?.start !== start) {
    bucket = { start, hours: 0, items: {} };
    buckets.push(bucket);
  }
  const { items } = bucket;

  for (const [id, { price, listed }] of summarize(auctions)) {
    const item = (items[id] ??= [0, 0, 0, 0]);
    item[0] += price;
    item[1] += listed;
    item[2]++;
  }

  const hours = house ? (ts - house.ts) / HOUR : Infinity;
  if (house && hours <= MAX_GAP_HOURS) {
    bucket.hours += hours;
    const sold = estimateSales(house.live.map(unpack), auctions, hours);
    for (const [id, units] of sold) {
      const item = (items[id] ??= [0, 0, 0, 0]);
      item[3] += units;
    }
  }

  state.houses[houseId] = { ts, live: auctions.map(pack), buckets };
  return true;
}

/** New items, plus unnamed ones weekly and the rest about monthly. */
export function getItemsToLookUp(state: State, now = Date.now()) {
  const listed = new Set(
    Object.values(state.houses).flatMap(house => house.live.map(a => a[1])),
  );
  return [...listed].filter(id => {
    const item = state.items[id];
    if (!item) return true;
    // Saved before translations were collected.
    if (item.name && item.namePt === undefined) return true;
    return now - item.checked > (item.name ? 25 : 7) * DAY;
  });
}

export function getHouseData(state: State, houseId: number): HouseData {
  const house = state.houses[houseId];
  if (!house) {
    return { demo: state.demo, updated: null, salesHours: 0, rows: [] };
  }

  const recent = house.buckets.filter(b => b.start > house.ts - SALES_WINDOW);
  const salesHours = recent.reduce((sum, bucket) => sum + bucket.hours, 0);
  const past = house.buckets.filter(b => b.start <= house.ts - DAY);

  const rows = [...summarize(house.live.map(unpack))].map(([id, summary]) => {
    const item = state.items[id];
    const sold = recent.reduce((n, b) => n + (b.items[id]?.[3] ?? 0), 0);
    const priceSum = past.reduce((n, b) => n + (b.items[id]?.[0] ?? 0), 0);
    const priceCount = past.reduce((n, b) => n + (b.items[id]?.[2] ?? 0), 0);

    return {
      id,
      name: item?.name ?? knownItems.get(id)?.name ?? `Item ${id}`,
      namePt: item?.namePt && item.namePt !== item.name ? item.namePt : null,
      icon: item?.icon ?? null,
      quality: item?.quality ?? 'COMMON',
      category: categorize(id, item?.classId, item?.subclassId),
      skill: getSkill(id),
      vendorPrice: item?.vendorPrice ?? 0,
      soldPerDay: salesHours
        ? Math.round((sold / salesHours) * 240) / 10
        : null,
      vsWeek: priceCount
        ? Math.round((summary.price / (priceSum / priceCount) - 1) * 100) / 100
        : null,
      ...summary,
    };
  });

  return { demo: state.demo, updated: house.ts, salesHours, rows };
}

/** A week of prices and sales for every item of one type. */
export function getHistory(
  state: State,
  houseId: number,
  category: Category,
): History {
  const buckets = state.houses[houseId]?.buckets ?? [];
  const ids = new Set(buckets.flatMap(bucket => Object.keys(bucket.items)));
  const items: History['items'] = {};

  for (const id of ids) {
    const info = state.items[id];
    const itemCategory = categorize(
      Number(id),
      info?.classId,
      info?.subclassId,
    );
    if (itemCategory !== category) continue;

    items[id] = buckets.map(bucket => {
      const item = bucket.items[id];
      if (!item) return null;
      const [priceSum, listedSum, snapshots, sold] = item;
      if (snapshots === 0) return [null, null, sold];
      return [
        Math.round(priceSum / snapshots),
        Math.round(listedSum / snapshots),
        sold,
      ];
    });
  }

  return {
    bucketHours: BUCKET_HOURS,
    buckets: buckets.map(({ start, hours }) => ({ start, hours })),
    items,
  };
}
