export type Category =
  | 'skinning'
  | 'herbalism'
  | 'mining'
  | 'cloth'
  | 'fishing'
  | 'enchanting'
  | 'elemental'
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

export interface HouseData {
  demo: boolean;
  updated: number | null;
  salesHours: number;
  rows: ItemRow[];
}
