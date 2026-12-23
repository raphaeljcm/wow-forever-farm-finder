import { Button } from '@/components/button';
import { useLocale } from '@/hooks/use-locale';
import { categoryFilters, type CategoryFilter as Value } from '@/lib/filters';

interface CategoryFilterProps {
  value: Value;
  onChange: (category: Value) => void;
}

/** Wraps on large screens. On phones, one row that scrolls and stays on top. */
export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  const { t } = useLocale();

  return (
    <div
      data-slot="category-filter"
      role="group"
      aria-label={t.type}
      className="flex flex-wrap gap-2 bg-background max-lg:sticky max-lg:top-0 max-lg:z-20 max-lg:-mx-4 max-lg:[scrollbar-width:none] max-lg:flex-nowrap max-lg:overflow-x-auto max-lg:px-4 max-lg:py-2.5"
    >
      {categoryFilters.map(category => (
        <Button
          key={category}
          active={value === category}
          aria-pressed={value === category}
          className="shrink-0 whitespace-nowrap"
          onClick={event => {
            onChange(category);
            event.currentTarget.scrollIntoView({
              behavior: 'smooth',
              block: 'nearest',
              inline: 'center',
            });
          }}
        >
          {t.categories[category]}
        </Button>
      ))}
    </div>
  );
}
