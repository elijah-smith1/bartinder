import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMenuStore, useCartStore } from '@/stores';
import { Header, CategoryTabs, DrinkRow, SpecialRow, DrinkMatchBanner } from '@/ui/components';
import { getCategories } from '@/services/MenuService';

export function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const showSearchInitially = searchParams.get('search') === '1';
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(showSearchInitially);

  const {
    filteredItems,
    items,
    isLoading,
    filters,
    setCategory,
    setSearchQuery: updateSearchFilter,
  } = useMenuStore();
  const { addItem } = useCartStore();

  useEffect(() => {
    if (showSearchInitially) {
      setShowSearch(true);
      searchParams.delete('search');
      setSearchParams(searchParams, { replace: true });
    }
  }, [showSearchInitially, searchParams, setSearchParams]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    updateSearchFilter(query);
  };

  const categories = getCategories(items);
  const specials = items.filter((item) => item.isSpecial && item.isAvailable).slice(0, 2);
  const nonSpecialItems = filteredItems.filter((item) => !item.isSpecial || !item.isAvailable);

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header title="Menu" />
        <div className="p-4 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-[color:var(--color-bg-muted)] rounded-[var(--radius-md)] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen safe-bottom">
      <Header title="Menu" />

      {/* Search bar */}
      <div className="px-4 py-2 border-b border-[color:var(--color-border-subtle)]">
        <div className="relative">
          <input
            type="search"
            placeholder="Search drinks..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm"
          />
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-text-muted)]" />
          {searchQuery && (
            <button
              onClick={() => handleSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text)]"
            >
              <XIcon />
            </button>
          )}
        </div>
      </div>

      {/* Drink Match banner */}
      <DrinkMatchBanner />

      {/* Category tabs */}
      <div className="px-4 py-2 border-b border-[color:var(--color-border-subtle)]">
        <CategoryTabs
          selected={filters.category}
          onChange={setCategory}
          availableCategories={categories}
        />
      </div>

      {/* Specials section */}
      {specials.length > 0 && !filters.category && !filters.searchQuery && (
        <section className="px-4 pt-4 pb-2">
          <h2 className="text-xs font-medium text-[color:var(--color-text-muted)] uppercase tracking-wide mb-2">
            Specials
          </h2>
          <div className="space-y-2">
            {specials.map((item) => (
              <SpecialRow key={item.id} item={item} onAdd={() => addItem(item.id)} />
            ))}
          </div>
        </section>
      )}

      {/* Menu items */}
      <div className="pb-4">
        {!filters.category && !filters.searchQuery && specials.length > 0 && (
          <h2 className="text-xs font-medium text-[color:var(--color-text-muted)] uppercase tracking-wide px-4 pt-4 pb-2">
            All Drinks
          </h2>
        )}

        {filteredItems.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-sm text-[color:var(--color-text-muted)]">No drinks found</p>
            {(filters.searchQuery || filters.category) && (
              <button
                onClick={() => {
                  handleSearch('');
                  setCategory(null);
                }}
                className="mt-2 text-sm text-[color:var(--color-accent)]"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div>
            {(filters.category || filters.searchQuery ? filteredItems : nonSpecialItems).map((item) => (
              <DrinkRow key={item.id} item={item} onAdd={() => addItem(item.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
