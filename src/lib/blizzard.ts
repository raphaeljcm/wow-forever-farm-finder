// The only file that knows Blizzard's URLs. The Forever auction routes are not
// officially documented, so if data stops arriving, look here first.
import { blizzard, ruleset } from './config.ts';
import type { Auction, ItemInfo, Snapshot } from './types.ts';

interface RawAuction {
  id: number;
  item: { id: number };
  quantity?: number;
  time_left: string;
}

interface RawCommodity extends RawAuction {
  unit_price: number;
}

interface RawGear extends RawAuction {
  /** Missing on bid-only auctions. */
  buyout?: number;
}

interface RawItem {
  /** By language, because requests don't ask for a single one. */
  name: Record<string, string>;
  quality?: { type: string };
  item_class?: { id: number };
  item_subclass?: { id: number };
  sell_price?: number;
}

interface RawMedia {
  assets?: { key: string; value: string }[];
}

const MAX_ATTEMPTS = 4;

/**
 * Many traded items are missing from Forever's own item data, so lookups fall
 * back to Classic Era and then retail.
 */
const ITEM_NAMESPACES = ['static-forever', 'static-classic1x', 'static'];

let token: { value: string; expires: number } | undefined;

async function getToken() {
  if (token && token.expires > Date.now()) return token.value;

  const credentials = Buffer.from(
    `${blizzard.clientId}:${blizzard.clientSecret}`,
  ).toString('base64');
  const response = await fetch(blizzard.tokenUrl, {
    method: 'POST',
    headers: { Authorization: `Basic ${credentials}` },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(
      `Battle.net refused the API keys (HTTP ${response.status})`,
    );
  }

  const body = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };
  token = {
    value: body.access_token,
    expires: Date.now() + (body.expires_in - 300) * 1000,
  };
  return token.value;
}

async function get(path: string, namespace: string) {
  const query = `namespace=${namespace}-${blizzard.region}`;

  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${blizzard.apiUrl}${path}?${query}`, {
      headers: { Authorization: `Bearer ${await getToken()}` },
      signal: AbortSignal.timeout(60_000),
    });
    const isBusy = response.status === 429 || response.status >= 500;
    if (!isBusy || attempt === MAX_ATTEMPTS) return response;
    await new Promise(resolve => setTimeout(resolve, 1000 * 2 ** attempt));
  }
}

async function getAuctions<T extends RawAuction>(path: string) {
  const response = await get(path, 'dynamic-forever');
  if (!response.ok)
    throw new Error(`Blizzard answered HTTP ${response.status}`);

  const body = (await response.json()) as { auctions?: T[] };
  const published = Date.parse(response.headers.get('last-modified') ?? '');
  return { ts: published || Date.now(), auctions: body.auctions ?? [] };
}

/** Returns null when nothing newer than `since` has been published. */
export async function fetchHouse(
  houseId: number,
  since?: number | null,
): Promise<Snapshot | null> {
  const path = `/data/wow/ruleset/${ruleset}/auctions/${houseId}`;

  const commodities = await getAuctions<RawCommodity>(`${path}/commodities`);
  if (since && commodities.ts <= since) return null;
  const gear = await getAuctions<RawGear>(path);

  const auctions: Auction[] = commodities.auctions.map(auction => ({
    id: auction.id,
    item: auction.item.id,
    quantity: auction.quantity ?? 1,
    price: auction.unit_price,
    timeLeft: auction.time_left,
  }));
  for (const auction of gear.auctions) {
    if (!auction.buyout) continue;
    const quantity = auction.quantity || 1;
    auctions.push({
      id: auction.id,
      item: auction.item.id,
      quantity,
      price: Math.round(auction.buyout / quantity),
      timeLeft: auction.time_left,
    });
  }

  return { ts: commodities.ts, auctions };
}

async function getItemData<T>(path: string): Promise<T | null> {
  for (const namespace of ITEM_NAMESPACES) {
    const response = await get(path, namespace);
    if (response.ok) return (await response.json()) as T;
    if (response.status !== 404 && response.status !== 403) {
      throw new Error(`${path}: HTTP ${response.status}`);
    }
  }
  return null;
}

/** Null when Blizzard has no data for the item in any game version. */
export async function fetchItem(id: number): Promise<ItemInfo | null> {
  const item = await getItemData<RawItem>(`/data/wow/item/${id}`);
  if (!item) return null;

  const media = await getItemData<RawMedia>(`/data/wow/media/item/${id}`);
  return {
    name: item.name.en_US,
    namePt: item.name.pt_BR ?? null,
    quality: item.quality?.type ?? 'COMMON',
    classId: item.item_class?.id ?? -1,
    subclassId: item.item_subclass?.id ?? -1,
    vendorPrice: item.sell_price ?? 0,
    icon: media?.assets?.find(({ key }) => key === 'icon')?.value ?? null,
  };
}
