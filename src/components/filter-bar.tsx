import { Input } from '@/components/input';
import { useLocale } from '@/hooks/use-locale';
import type { Filters } from '@/lib/filters';

interface FilterBarProps {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const { t } = useLocale();

  return (
      <div data-slot="filter-bar" className="grid grid-cols-2 items-end gap-3 lg:flex lg:items-center">
        <Input
          type="search"
          placeholder={t.search}
          aria-label={t.search}
          className="min-w-0 max-lg:col-span-2 lg:flex-1"
          value={filters.search}
          onChange={event => onChange({ search: event.target.value })}
        />
        <label className="flex gap-1.5 text-muted max-lg:flex-col lg:items-center">
          {t.units}
          <Input
            type="number"
            min={1}
            className="w-full text-foreground lg:w-24"
            value={filters.units}
            onChange={event => onChange({ units: event.target.value })}
          />
        </label>
        <label className="flex gap-1.5 text-muted max-lg:flex-col lg:items-center">
          {t.minSold}
          <Input
            type="number"
            min={0}
            className="w-full text-foreground lg:w-24"
            value={filters.minSold}
            onChange={event => onChange({ minSold: event.target.value })}
          />
        </label>
      </div>
  );
}
