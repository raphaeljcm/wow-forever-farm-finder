import { Button } from '@/components/button';
import { useLocale } from '@/hooks/use-locale';
import { sortKeys, type Filters, type SortKey } from '@/lib/filters';

interface SortSelectProps {
  sort: SortKey;
  direction: Filters['direction'];
  /** Sorting by the current key again flips the direction. */
  onSort: (key: SortKey) => void;
}

export function SortSelect({ sort, direction, onSort }: SortSelectProps) {
  const { t } = useLocale();
  const directionLabel = direction === 'asc' ? t.ascending : t.descending;

  return (
    <div data-slot="sort-select" className="flex items-center gap-2">
      <label className="flex min-w-0 flex-1 items-center gap-2 text-muted">
        <span className="shrink-0">{t.sortBy}</span>
        <select
          value={sort}
          onChange={event => onSort(event.target.value as SortKey)}
          className="min-w-0 flex-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-base text-foreground focus-visible:outline-2 focus-visible:outline-accent"
        >
          {sortKeys.map(key => (
            <option key={key} value={key}>
              {t.columns[key]}
            </option>
          ))}
        </select>
      </label>
      <Button
        aria-label={directionLabel}
        title={directionLabel}
        onClick={() => onSort(sort)}
      >
        {direction === 'asc' ? '↑' : '↓'}
      </Button>
    </div>
  );
}
