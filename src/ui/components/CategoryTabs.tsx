import type { DrinkCategory } from '@/models';

const CATEGORIES: { value: DrinkCategory | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'Cocktail', label: 'Cocktails' },
  { value: 'Beer', label: 'Beer' },
  { value: 'Wine', label: 'Wine' },
  { value: 'ZeroProof', label: 'Zero Proof' },
];

interface CategoryTabsProps {
  selected: DrinkCategory | null;
  onChange: (category: DrinkCategory | null) => void;
  availableCategories?: DrinkCategory[];
}

export function CategoryTabs({ selected, onChange, availableCategories }: CategoryTabsProps) {
  const filteredCategories = availableCategories
    ? CATEGORIES.filter((c) => c.value === null || availableCategories.includes(c.value))
    : CATEGORIES;

  return (
    <div className="flex gap-1 overflow-x-auto no-scrollbar py-1">
      {filteredCategories.map((category) => {
        const isSelected = selected === category.value;
        return (
          <button
            key={category.label}
            onClick={() => onChange(category.value)}
            className={`
              px-3 py-2 rounded-[var(--radius-md)] whitespace-nowrap
              text-sm font-medium transition-colors duration-150
              ${isSelected
                ? 'bg-[color:var(--color-accent)] text-[color:var(--color-accent-text)]'
                : 'text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)]'
              }
            `}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
