import test from 'node:test'; import assert from 'node:assert/strict';
import { summarize, estimateSales } from '../lib/market.js';
import { emptyState, addSnapshot, houseTable } from '../lib/state.js';
import { rowsHTML, pick, defaults } from '../site/view.js';
const a = (id, qty, price, left = 'LONG', item = 2318) => ({ id, item, qty, price, left });
const H = 3600e3, t = Date.UTC(2026, 11, 20, 10);
test('price averages the cheapest 15% of units', () => assert.deepEqual(summarize([a(1, 10, 100), a(2, 10, 200), a(3, 80, 900)]).get(2318), { min: 100, price: 133, listed: 100 }));
test('counts sales, ignores possible expiries and overpriced cancellations', () => {
  const prev = [a(1, 5, 100), a(2, 7, 100, 'SHORT'), a(3, 9, 500), a(4, 10, 100), a(5, 20, 100)];
  assert.equal(estimateSales(prev, [a(4, 4, 100), a(5, 20, 100)], 1).get(2318), 11);
});
test('history gives daily sales, skips long gaps, compares with earlier days', () => {
  const s = emptyState();
  addSnapshot(s, 113, { ts: t, auctions: [a(1, 5, 100), a(2, 5, 100)] });
  assert.equal(houseTable(s, 113).rows[0].soldPerDay, null);
  addSnapshot(s, 113, { ts: t + H, auctions: [a(2, 5, 100)] });
  let r = houseTable(s, 113).rows[0];
  assert.equal(r.soldPerDay, 120); assert.equal(r.vsWeek, null); assert.equal(r.name, 'Light Leather');
  addSnapshot(s, 113, { ts: t + 24 * H, auctions: [a(3, 1, 150)] });
  assert.equal(houseTable(s, 113).salesHours, 1); assert.equal(houseTable(s, 113).rows[0].vsWeek, 0.5);
  assert.equal(addSnapshot(s, 113, { ts: t + 24 * H, auctions: [] }), false);
  addSnapshot(s, 113, { ts: t + 24 * 20 * H, auctions: [a(9, 1, 1)] });
  assert.equal(Object.keys(s.houses[113].days).length, 1); assert.equal(s.houses[113].steps.length, 0);
});
test('item names are escaped', () => {
  const data = { cut: 0.05, rows: [{ id: 1, name: '<b>x', quality: 'COMMON', cat: 'skinning', min: 1, price: 1, listed: 1, vendor: 0, soldPerDay: 1, vsWeek: null }] };
  assert.ok(!rowsHTML(pick(data, defaults), 0.05).includes('<b>'));
});
