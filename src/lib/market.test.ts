import assert from 'node:assert/strict';
import test from 'node:test';

import { applyFilters, defaultFilters } from './filters.ts';
import { formatMoney } from './format.ts';
import { estimateSales, summarize } from './market.ts';
import { addSnapshot, createState, getHouseData } from './state.ts';
import type { Auction } from './types.ts';

const HOUR = 3_600_000;
const LIGHT_LEATHER = 2318;
const start = Date.UTC(2026, 11, 20, 10);

const auction = (
  id: number,
  quantity: number,
  price: number,
  timeLeft = 'LONG',
): Auction => ({ id, item: LIGHT_LEATHER, quantity, price, timeLeft });

test('price averages the cheapest 15% of units', () => {
  const auctions = [
    auction(1, 10, 100),
    auction(2, 10, 200),
    auction(3, 80, 900),
  ];
  assert.deepEqual(summarize(auctions).get(LIGHT_LEATHER), {
    min: 100,
    price: 133,
    listed: 100,
  });
});

test('sales skip possible expiries and overpriced cancellations', () => {
  const previous = [
    auction(1, 5, 100),
    auction(2, 7, 100, 'SHORT'),
    auction(3, 9, 500),
    auction(4, 10, 100),
    auction(5, 20, 100),
  ];
  const next = [auction(4, 4, 100), auction(5, 20, 100)];
  assert.equal(estimateSales(previous, next, 1).get(LIGHT_LEATHER), 11);
});

test('history gives daily sales and compares with earlier days', () => {
  const state = createState();
  const add = (hours: number, auctions: Auction[]) =>
    addSnapshot(state, 113, { ts: start + hours * HOUR, auctions });
  const data = () => getHouseData(state, 113);

  add(0, [auction(1, 5, 100), auction(2, 5, 100)]);
  assert.equal(data().rows[0].soldPerDay, null);

  add(1, [auction(2, 5, 100)]);
  assert.equal(data().rows[0].soldPerDay, 120);
  assert.equal(data().rows[0].vsWeek, null);
  assert.equal(data().rows[0].name, 'Light Leather');

  add(24, [auction(3, 1, 150)]);
  assert.equal(data().salesHours, 1, 'long gaps are skipped');
  assert.equal(data().rows[0].vsWeek, 0.5);
  assert.equal(add(24, []), false, 'old snapshots are ignored');

  add(24 * 20, [auction(4, 1, 100)]);
  assert.equal(Object.keys(state.houses[113].days).length, 1);
  assert.equal(state.houses[113].steps.length, 0);
});

test('farm value is capped by demand and drives the default order', () => {
  const base = {
    quality: 'COMMON',
    category: 'skinning' as const,
    min: 100,
    listed: 50,
    vendorPrice: 0,
    vsWeek: null,
  };
  const rows = [
    { ...base, id: 1, name: 'Slow', price: 1000, soldPerDay: 4 },
    { ...base, id: 2, name: 'Fast', price: 100, soldPerDay: 4000 },
  ];
  const result = applyFilters(rows, defaultFilters, 0.05);
  assert.deepEqual(
    result.map(row => [row.name, row.farmValue]),
    [
      ['Fast', 9500],
      ['Slow', 950],
    ],
  );
});

test('money reads like the game', () => {
  assert.equal(formatMoney(21_650), '2g 16s');
  assert.equal(formatMoney(4_752), '47s 52c');
  assert.equal(formatMoney(12_345_678), '1,234g');
  assert.equal(formatMoney(0), '0c');
});
