import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { useLocale } from '@/hooks/use-locale';
import { categoryFilters, type Filters } from '@/lib/filters';

interface FilterBarProps {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const { t } = useLocale();

  return (
    <div data-slot="filter-bar" className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.type}>
        {categoryFilters.map(category => (
          <Button
            key={category}
            active={filters.category === category}
            aria-pressed={filters.category === category}
            onClick={() => onChange({ category })}
          >
            {t.categories[category]}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          placeholder={t.search}
          aria-label={t.search}
          className="min-w-0 flex-[1_1_200px]"
          value={filters.search}
          onChange={event => onChange({ search: event.target.value })}
        />
        <label className="flex items-center gap-1.5 text-muted">
          {t.units}
          <Input
            type="number"
            min={1}
            className="w-24 text-foreground"
            value={filters.units}
            onChange={event => onChange({ units: event.target.value })}
          />
        </label>
        <label className="flex items-center gap-1.5 text-muted">
          {t.minSold}
          <Input
            type="number"
            min={0}
            className="w-24 text-foreground"
            value={filters.minSold}
            onChange={event => onChange({ minSold: event.target.value })}
          />
        </label>
      </div>
    </div>
  );
}
