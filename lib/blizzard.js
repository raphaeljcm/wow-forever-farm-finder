// The only file that knows Blizzard's URLs. The Forever auction routes are not
// officially documented, so if data stops arriving, look here first.
import { config } from './config.js';
let token;
async function getToken() {
  if (token && token.until > Date.now()) return token.value;
  const r = await fetch(config.oauth, {
    method: 'POST', body: new URLSearchParams({ grant_type: 'client_credentials' }),
    headers: { Authorization: 'Basic ' + Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64') },
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`Battle.net refused the API keys (HTTP ${r.status}). Check .env.`);
  const j = await r.json();
  token = { value: j.access_token, until: Date.now() + (j.expires_in - 300) * 1000 };
  return token.value;
}
async function get(path, namespace, headers = {}) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(`${config.api}${path}?namespace=${namespace}-${config.region}&locale=en_US`, {
      headers: { ...headers, Authorization: `Bearer ${await getToken()}` }, signal: AbortSignal.timeout(60000),
    });
    if (r.status === 401 && attempt === 0) { token = undefined; continue; }
    if ((r.status === 429 || r.status >= 500) && attempt < 3) {
      await new Promise(ok => setTimeout(ok, 1000 * 2 ** attempt)); continue;
    }
    return r;
  }
}
/** Returns null when Blizzard has not published a newer snapshot than `since` (ms). */
export async function fetchHouse(houseId, since) {
  const base = `/data/wow/ruleset/${config.ruleset}/auctions/${houseId}`;
  const read = async path => {
    const r = await get(path, 'dynamic-forever');
    if (!r.ok) throw new Error(`Auction house ${houseId}: Blizzard answered HTTP ${r.status}`);
    return { ts: Date.parse(r.headers.get('last-modified')) || Date.now(), list: (await r.json()).auctions ?? [] };
  };
  const goods = await read(`${base}/commodities`);
  if (since && goods.ts <= since) return null;
  const gear = await read(base);
  const auctions = [];
  for (const a of goods.list) auctions.push({ id: a.id, item: a.item.id, qty: a.quantity, price: a.unit_price, left: a.time_left });
  for (const a of gear.list) {
    if (a.buyout) auctions.push({ id: a.id, item: a.item.id, qty: a.quantity || 1, price: Math.round(a.buyout / (a.quantity || 1)), left: a.time_left });
  }
  return { ts: goods.ts, auctions };
}
/** Many traded items are missing from Forever's own item data, so fall back to Classic Era, then retail. */
export async function fetchItem(id) {
  for (const ns of ['static-forever', 'static-classic1x', 'static']) {
    const r = await get(`/data/wow/item/${id}`, ns);
    if (r.ok) {
      const j = await r.json();
      return { name: j.name, quality: j.quality?.type ?? 'COMMON', cls: j.item_class?.id ?? -1, sub: j.item_subclass?.id ?? -1, vendor: j.sell_price ?? 0 };
    }
    if (r.status !== 404 && r.status !== 403) throw new Error(`Item ${id}: HTTP ${r.status}`);
  }
  return null;
}
