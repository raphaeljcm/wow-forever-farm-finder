import { FarmFinder } from '@/components/farm-finder';
import { HelpDialog } from '@/components/help-dialog';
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

  const dataPath = `${process.env.PAGES_BASE_PATH ?? ''}/data`;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-12">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Forever Farm</h1>
        <div className="flex items-center gap-2">
          <HouseNav houses={houses} current={house.slug} />
          <HelpDialog />
        </div>
      </header>

      <FarmFinder
        key={house.slug}
        initialData={{ ...data, rows }}
        cut={house.cut}
        dataUrl={`${dataPath}/${house.slug}.json`}
        historyUrl={`${dataPath}/history/${house.slug}`}
      />

      <footer className="mt-4 max-w-prose space-y-2 text-[13px] text-muted">
        <p>
          PvP, {blizzard.region.toUpperCase()}. Data from the Blizzard
          Battle.net API. A fan project, not affiliated with or endorsed by
          Blizzard Entertainment.
        </p>
      </footer>
    </main>
  );
}
