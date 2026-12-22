import { FarmFinder } from '@/components/farm-finder';
import { HouseNav } from '@/components/house-nav';
import { blizzard, houses } from '@/lib/config';
import { defaultFilters, matchesCategory } from '@/lib/filters';
import { getHouseData, loadState } from '@/lib/state';
import type { House } from '@/lib/types';

interface HouseViewProps {
  house: House;
}

export function HouseView({ house }: HouseViewProps) {
  const data = getHouseData(loadState(), house.id);
  // The page ships with the default view; the browser then loads the rest.
  const rows = data.rows.filter(row =>
    matchesCategory(row, defaultFilters.category),
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-12">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Forever Farm</h1>
        <HouseNav houses={houses} current={house.slug} />
      </header>

      <FarmFinder
        key={house.slug}
        initialData={{ ...data, rows }}
        cut={house.cut}
        dataUrl={`${process.env.PAGES_BASE_PATH ?? ''}/data/${house.slug}.json`}
      />

      <footer className="mt-4 max-w-prose space-y-2 text-[13px] text-muted">
        <p>
          <strong>Farm value</strong> is what your batch could bring after the{' '}
          {Math.round(house.cut * 100)}% auction cut. It assumes you can take at
          most a quarter of a day’s sales, so slow items don’t float to the top.{' '}
          <strong>Price each</strong> averages the cheapest 15% of units.{' '}
          <strong>Sold per day</strong> is estimated from listings that
          disappear between updates; some of those were cancelled. It doesn’t
          know how long an item takes to farm.
        </p>
        <p>
          PvP, {blizzard.region.toUpperCase()}. Data from the Blizzard
          Battle.net API. A fan project, not affiliated with or endorsed by
          Blizzard Entertainment.
        </p>
      </footer>
    </main>
  );
}
