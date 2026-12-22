// Fills the app with invented prices, so it can be worked on without API keys.
import { knownItems } from '../src/lib/categories.ts';
import { horde, houses } from '../src/lib/config.ts';
import { addSnapshot, createState, saveState } from '../src/lib/state.ts';
import type { Auction, ItemInfo } from '../src/lib/types.ts';

const HOURS = 7 * 24;
const HOUR = 3_600_000;

let seed = 7;
const random = () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;

const items = new Map<number, ItemInfo>();
for (const [id, { name }] of knownItems) {
  items.set(id, {
    name,
    quality: 'COMMON',
    classId: 7,
    subclassId: 0,
    vendorPrice: 5,
    namePt: null,
    icon: null,
  });
}
const gear: [string, string, number][] = [
  ['Demo Longsword', 'UNCOMMON', 2],
  ['Demo Chain Vest', 'RARE', 4],
  ['Demo Recipe Scroll', 'UNCOMMON', 9],
];
gear.forEach(([name, quality, classId], index) =>
  items.set(index + 1, {
    name,
    quality,
    classId,
    subclassId: 0,
    vendorPrice: 900,
    namePt: null,
    icon: null,
  }),
);

const state = createState(true);
const now = Date.now();
for (const [id, item] of items) state.items[id] = { ...item, checked: now };

for (const house of houses) {
  const scale = house === horde ? 1 : 0.2;
  const markets = new Map(
    [...items.keys()].map(id => [
      id,
      { price: 80 * Math.exp(random() * 6), demand: random() * 0.12 },
    ]),
  );
  let nextId = 1;
  let live: Auction[] = [];

  for (let hour = HOURS; hour >= 0; hour--) {
    live = live.filter(a => random() > (markets.get(a.item)?.demand ?? 0));
    for (const [item, market] of markets) {
      market.price *= 1 + (random() - 0.5) * 0.04;
      const wanted = 2 + Math.round(18 * scale * random());
      const listed = live.filter(a => a.item === item).length;
      for (let n = listed; n < wanted; n++) {
        live.push({
          id: nextId++,
          item,
          quantity: 1 + Math.floor(random() * 20),
          price: Math.max(1, Math.round(market.price * (1 + random() * 0.6))),
          timeLeft: 'VERY_LONG',
        });
      }
    }
    addSnapshot(state, house.id, { ts: now - hour * HOUR, auctions: live });
  }
}

saveState(state);
console.log('Demo prices are ready. Start the app with: npm run dev');
