export type Category =
  | 'skinning'
  | 'herbalism'
  | 'mining'
  | 'cloth'
  | 'fishing'
  | 'enchanting'
  | 'elemental'
  | 'crafted'
  | 'materials'
  | 'weapons'
  | 'armor'
  | 'recipes'
  | 'consumables'
  | 'other';

export interface Auction {
  id: number;
  item: number;
  quantity: number;
  /** Price per unit, in copper. */
  price: number;
  timeLeft: string;
}

export interface Snapshot {
  /** When Blizzard published it, in milliseconds. */
  ts: number;
  auctions: Auction[];
}

export interface ItemInfo {
  name: string;
  quality: string;
  classId: number;
  subclassId: number;
  vendorPrice: number;
  /** Image URL on Blizzard's servers. */
  icon: string | null;
}

export interface House {
  id: number;
  name: string;
  slug: string;
  path: string;
  /** Share of each sale the auction house keeps. */
  cut: number;
}

export interface ItemRow {
  id: number;
  name: string;
  icon: string | null;
  quality: string;
  category: Category;
  min: number;
  price: number;
  listed: number;
  vendorPrice: number;
  /** Null until there are two snapshots to compare. */
  soldPerDay: number | null;
  /** Change against the past week's average. Null without earlier days. */
  vsWeek: number | null;
}

/** One item in one bucket: price, units listed, units sold. Null if absent. */
export type HistoryPoint =
  [price: number | null, listed: number | null, sold: number] | null;

export interface History {
  bucketHours: number;
  /** `hours` is how much of the bucket has a sales estimate. */
  buckets: { start: number; hours: number }[];
  /** Aligned with `buckets`. */
  items: Record<string, HistoryPoint[]>;
}

export interface HouseData {
  demo: boolean;
  updated: number | null;
  salesHours: number;
  rows: ItemRow[];
}
