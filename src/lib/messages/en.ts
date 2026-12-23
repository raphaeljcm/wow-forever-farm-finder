import { formatNumber } from '../format.ts';

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
const number = (value: number) => formatNumber(value, 'en-US');

export const en = {
  /** Used to format numbers and dates. */
  tag: 'en-US',
  language: 'Language',
  auctionHouse: 'Auction house',
  footer: (region: string) =>
    `PvP, ${region}. Data from the Blizzard Battle.net API. A fan project, not affiliated with or endorsed by Blizzard Entertainment.`,

  pricesFrom: (time: string) => `Prices from ${time}`,
  noPrices: 'No prices yet.',
  demo: 'Demo numbers. These prices are invented, so don’t farm by them.',
  stale: (hours: number) =>
    `These prices are ${hours} hours old. The hourly update may have stopped.`,
  salesUnknown:
    'Sales aren’t known until the second update, about an hour after the first. Until then, farm value leans on how many are listed.',
  salesEarly: (hours: number) =>
    `Sales are based on only ${hours} h so far. They get steadier after a day.`,
  noMatches: 'Nothing matches these filters.',
  itemCount: (total: number) => `${number(total)} items`,
  itemCountLimited: (total: number, shown: number) =>
    `${number(total)} items, showing the first ${shown}`,

  type: 'Type',
  search: 'Search items',
  units: 'Units I’d farm',
  minSold: 'Min sold per day',
  categories: {
    gathering: 'All gathering',
    skinning: 'Skinning',
    herbalism: 'Herbalism',
    mining: 'Mining',
    cloth: 'Tailoring cloth',
    fishing: 'Fishing',
    enchanting: 'Enchanting',
    elemental: 'Elemental',
    crafted: 'Crafted materials',
    materials: 'Other materials',
    weapons: 'Weapons',
    armor: 'Armor',
    recipes: 'Recipes',
    consumables: 'Consumables',
    other: 'Other',
    all: 'Everything',
  },
  columns: {
    name: 'Item',
    category: 'Type',
    skill: 'Skill',
    farmValue: 'Farm value',
    price: 'Price each',
    min: 'Cheapest',
    soldPerDay: 'Sold per day',
    listed: 'Listed',
    vsWeek: 'vs. week',
  },
  vendorPaysMore: 'vendor pays more',
  whereToGet: 'Where to get it on Wowhead',
  opensInNewTab: 'opens in a new tab',
  needsSkill: (profession: string, skill: string) =>
    `Needs ${profession} ${skill}`,
  each: (price: string) => `${price} each`,
  demandLevels: {
    fast: 'Sells fast',
    steady: 'Sells steadily',
    slow: 'Sells slowly',
  },
  sortBy: 'Sort by',
  ascending: 'Lowest first',
  descending: 'Highest first',
  close: 'Close',

  demandUnknown:
    'We’ll know whether people are buying this after the next hourly update.',
  noDemand: (hours: number, listed: number) =>
    `No sales seen in the last ${count(hours, 'hour')}, with ${number(listed)} listed. It could be hard to sell.`,
  demand: (sold: number, listed: number, days: number) =>
    `About ${number(sold)} sell per day. At that pace, the ${number(listed)} listed now would sell in ${
      days < 1 ? 'less than a day' : `about ${count(Math.round(days), 'day')}`
    }.`,

  historyLoading: 'Loading the past week…',
  historyFailed:
    'The past week didn’t load. Close this item and open it again.',
  historyEmpty: (hours: number) =>
    `The graphs start once there’s more history. They gain a point every ${hours} hours and show the past week.`,
  notListed: 'Not listed',
  priceNow: (price: string) => `${price} now`,
  soldOnAverage: (sold: string) => `${sold} on average`,

  help: {
    open: 'How it works',
    close: 'Got it',
    title: 'How to use this',
    intro:
      'This page shows what’s worth farming and selling on the WoW: Forever PvP auction house. Prices update about once an hour.',
    steps: [
      'Pick what your character can farm, like Skinning or Mining.',
      'Look at the top of the list. It’s sorted by farm value.',
      'Open an item to see if people are buying it, how its price moved over the past week, and where to get it on Wowhead. In the table, the map pin goes straight there.',
    ],
    columnsTitle: 'What the columns mean',
    columns: {
      skill:
        'The profession level you need to gather it. Skinning is approximate (~), because it depends on the beast’s level.',
      farmValue:
        'What you could make by farming this item now, after the auction house’s cut. Start here: higher is better.',
      price: 'What one unit realistically sells for right now.',
      min: 'The lowest listing. Go just under it to sell first.',
      soldPerDay:
        'How many units sell in a day. A high price means little if this is near zero.',
      listed: 'How many you’re competing with.',
      vsWeek: 'Today’s price against the past week’s average.',
    },
    vendorTitle: 'Vendor pays more',
    vendor:
      'A red tag beside some names. Sell those to any NPC vendor: you’d get at least as much as here, right away.',
    farmValueTitle: 'How farm value works',
    farmValue:
      'Say a hide sells for 2g, 40 sell per day, and you farm 100. Other people are selling too, so we count on you selling a quarter of the day’s 40, which is 10. That’s 20g, or 19g after the 5% cut. Change “Units I’d farm” to match how much you’d gather.',
    estimate:
      'Sales are an estimate: we count listings that disappear between updates, and some of those were cancelled. We also don’t know how long an item takes to farm.',
  },
};

export type Messages = typeof en;
