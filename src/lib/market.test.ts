import assert from 'node:assert/strict';
import test from 'node:test';

import { applyFilters, defaultFilters } from './filters.ts';
import { formatMoney, formatSkill } from './format.ts';
import { getSkill } from './skills.ts';
import { estimateSales, summarize } from './market.ts';
import { addSnapshot, createState, getHistory, getHouseData } from './state.ts';
import { getDemandLevel, getDemandText } from './demand.ts';
import { en } from './messages/en.ts';
import { pt } from './messages/pt.ts';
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
  assert.equal(state.houses[113].buckets.length, 1);
});

test('history has a point every four hours, with gaps where unlisted', () => {
  const state = createState();
  const add = (hours: number, auctions: Auction[]) =>
    addSnapshot(state, 113, { ts: start + hours * HOUR, auctions });

  add(0, [auction(1, 5, 100)]); // 10:00, in the 08:00 bucket
  add(1, [auction(1, 5, 100), auction(2, 5, 300)]);
  add(2, []); // 12:00: everything sold or cancelled
  add(6, [auction(3, 8, 200)]); // 16:00

  const history = getHistory(state, 113, 'skinning');
  assert.deepEqual(
    history.buckets.map(bucket => bucket.hours),
    [1, 1, 4],
  );
  assert.deepEqual(history.items[LIGHT_LEATHER], [
    [100, 8, 0],
    [null, null, 5],
    [200, 8, 0],
  ]);
  assert.deepEqual(getHistory(state, 113, 'mining').items, {});
});

test('demand is explained in words', () => {
  const text = (soldPerDay: number | null, listed: number) =>
    getDemandText({ soldPerDay, listed }, 48, en);
  assert.match(text(60, 180), /60 sell per day.*about 3 days/);
  assert.match(text(60, 10), /less than a day/);
  assert.match(text(0, 181), /No sales seen in the last 48 hours/);
  assert.match(text(null, 5), /next hourly update/);
  assert.equal(
    getDemandText({ soldPerDay: 1200, listed: 1200 }, 48, pt),
    'Cerca de 1.200 vendidos por dia. Nesse ritmo, os 1.200 à venda agora sairiam em cerca de 1 dia.',
  );
});

test('farm value is capped by demand and drives the default order', () => {
  const base = {
    namePt: null,
    icon: null,
    quality: 'COMMON',
    category: 'skinning' as const,
    skill: null,
    min: 100,
    listed: 50,
    vendorPrice: 0,
    vsWeek: null,
  };
  const rows = [
    { ...base, id: 1, name: 'Slow', price: 1000, soldPerDay: 4 },
    { ...base, id: 2, name: 'Fast', price: 100, soldPerDay: 4000 },
  ];
  const result = applyFilters(rows, defaultFilters, 0.05, 'en');
  assert.deepEqual(
    result.map(row => [row.name, row.farmValue]),
    [
      ['Fast', 9500],
      ['Slow', 950],
    ],
  );
});

test('money reads like the game', () => {
  assert.equal(formatMoney(21_650, 'en-US'), '2g 16s');
  assert.equal(formatMoney(4_752, 'en-US'), '47s 52c');
  assert.equal(formatMoney(12_345_678, 'en-US'), '1,234g');
  assert.equal(formatMoney(0, 'en-US'), '0c');
});

test('items are shown in the chosen language and found in both', () => {
  const row = {
    id: 1,
    name: 'Healing Potion',
    namePt: 'Poção de Cura',
    icon: null,
    quality: 'COMMON',
    category: 'consumables' as const,
    skill: null,
    min: 1,
    price: 1,
    listed: 1,
    vendorPrice: 0,
    soldPerDay: 1,
    vsWeek: null,
  };
  const find = (search: string, locale: 'en' | 'pt') =>
    applyFilters(
      [row],
      { ...defaultFilters, category: 'all', search },
      0.05,
      locale,
    ).map(item => item.name);

  assert.deepEqual(find('pocao', 'en'), ['Healing Potion']);
  assert.deepEqual(find('healing', 'pt'), ['Poção de Cura']);
  assert.deepEqual(find('sword', 'pt'), []);
});

test('demand levels follow how long the listed units would last', () => {
  const level = (soldPerDay: number | null, listed: number) =>
    getDemandLevel({ soldPerDay, listed });
  assert.equal(level(100, 80), 'fast');
  assert.equal(level(100, 400), 'steady');
  assert.equal(level(100, 900), 'slow');
  assert.equal(level(0, 10), 'slow');
  assert.equal(level(null, 10), null);
});

test('required skill is approximate only for skinning', () => {
  assert.equal(getSkill(4625), 205, 'Firebloom');
  assert.equal(getSkill(13468), 300, 'Black Lotus');
  assert.equal(getSkill(2589), null, 'Linen Cloth');
  assert.equal(formatSkill({ skill: 205, category: 'herbalism' }), '205');
  assert.equal(formatSkill({ skill: 150, category: 'skinning' }), '~150');
  assert.equal(formatSkill({ skill: 1, category: 'skinning' }), '1');
  assert.equal(formatSkill({ skill: null, category: 'cloth' }), '–');
});
