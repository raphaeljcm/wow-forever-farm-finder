// Invented numbers so the app can be tried before the Blizzard keys exist.
import { config } from './lib/config.js';
import { known } from './lib/categories.js';
import { emptyState, addSnapshot, saveState } from './lib/state.js';
const state = { ...emptyState(), demo: true }, houses = config.houses;
{
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const extra = [[1, 'Demo Longsword', 2, 7, 'UNCOMMON'], [2, 'Demo Chain Vest', 4, 3, 'RARE'], [3, 'Demo Recipe Scroll', 9, 0, 'UNCOMMON']];
  for (const [id, k] of known) state.items[id] = { name: k.name, quality: 'COMMON', cls: 7, sub: 0, vendor: 5 };
  for (const [id, name, cls, sub, quality] of extra) state.items[id] = { name, quality, cls, sub, vendor: 900 };
  const ids = [...known.keys(), ...extra.map(e => e[0])];
  const end = Date.now() - 12 * 60e3;
  for (const h of houses) {
    const scale = h.id === houses[0].id ? 1 : 0.2;
    const base = new Map(ids.map(id => [id, { p: Math.round(80 * Math.exp(rnd() * 6)), d: rnd() }]));
    let next = 1, live = [];
    for (let t = 48; t >= 0; t--) {
      live = live.filter(a => rnd() > base.get(a.item).d * 0.12);
      for (const id of ids) {
        const b = base.get(id); b.p *= 1 + (rnd() - 0.5) * 0.04;
        const want = 2 + Math.round(18 * scale * rnd());
        for (let n = live.filter(a => a.item === id).length; n < want; n++)
          live.push({ id: next++, item: id, qty: 1 + Math.floor(rnd() * 20), price: Math.max(1, Math.round(b.p * (1 + rnd() * 0.6))), left: 'VERY_LONG' });
      }
      addSnapshot(state, h.id, { ts: end - t * 3600e3, auctions: live.map(a => ({ ...a })) });
    }
  }
}
saveState(config.stateFile, state);
