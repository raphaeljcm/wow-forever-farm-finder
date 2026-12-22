import { Button } from '@/components/button';
import { Input } from '@/components/input';
import {
  categoryLabels,
  type CategoryFilter,
  type Filters,
} from '@/lib/filters';

interface FilterBarProps {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
}

const categories = Object.entries(categoryLabels) as [CategoryFilter, string][];

export function FilterBar({ filters, onChange }: FilterBarProps) {
  return (
    <div data-slot="filter-bar" className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Type">
        {categories.map(([category, label]) => (
          <Button
            key={category}
            active={filters.category === category}
            aria-pressed={filters.category === category}
            onClick={() => onChange({ category })}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          placeholder="Search items"
          aria-label="Search items"
          className="min-w-0 flex-[1_1_200px]"
          value={filters.search}
          onChange={event => onChange({ search: event.target.value })}
        />
        <label className="flex items-center gap-1.5 text-muted">
          Units I’d farm
          <Input
            type="number"
            min={1}
            className="w-24 text-foreground"
            value={filters.units}
            onChange={event => onChange({ units: event.target.value })}
          />
        </label>
        <label className="flex items-center gap-1.5 text-muted">
          Min sold per day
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
