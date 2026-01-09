import { Link, useParams } from 'react-router-dom';
import type { MenuItem } from '@/models';
import { formatMoney } from '@/models';

interface DrinkRowProps {
  item: MenuItem;
  onAdd?: () => void;
}

/**
 * Menu row - minimal, scannable design for menu lists.
 */
export function DrinkRow({ item, onAdd }: DrinkRowProps) {
  const { barSlug } = useParams<{ barSlug: string }>();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAdd?.();
  };

  return (
    <Link
      to={`/b/${barSlug}/drink/${item.id}`}
      className={`
        flex items-center gap-3 py-3 px-4
        border-b border-[color:var(--color-border-subtle)]
        transition-colors duration-150
        hover:bg-[color:var(--color-bg-elevated)]
        ${!item.isAvailable ? 'opacity-50' : ''}
      `}
    >
      {/* Thumbnail */}
      <div className="w-12 h-12 flex-shrink-0 rounded-[var(--radius-md)] overflow-hidden bg-[color:var(--color-bg-muted)]">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="drink-placeholder w-full h-full text-base" data-category={item.category} />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-[15px] font-medium text-[color:var(--color-text)] truncate">
            {item.name}
          </h3>
          {item.isSpecial && item.isAvailable && (
            <span className="flex-shrink-0 text-xs text-[color:var(--color-accent)]">Special</span>
          )}
        </div>
        <p className="text-sm text-[color:var(--color-text-muted)] truncate">
          {item.description}
        </p>
      </div>

      {/* Price and action */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {!item.isAvailable ? (
          <span className="text-xs text-[color:var(--color-text-muted)]">Sold out</span>
        ) : (
          <>
            <span className="text-sm font-medium text-[color:var(--color-text)] tabular-nums">
              {formatMoney(item.price)}
            </span>
            {onAdd && (
              <button
                onClick={handleAdd}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-[color:var(--color-accent)] text-[color:var(--color-accent-text)] hover:opacity-90 transition-opacity"
                aria-label="Add to cart"
              >
                <PlusIcon />
              </button>
            )}
          </>
        )}
      </div>
    </Link>
  );
}

/**
 * Compact special card for highlighting 1-2 specials at top of menu.
 */
export function SpecialRow({ item, onAdd }: DrinkRowProps) {
  const { barSlug } = useParams<{ barSlug: string }>();

  return (
    <Link
      to={`/b/${barSlug}/drink/${item.id}`}
      className="flex items-center gap-3 p-3 rounded-[var(--radius-lg)] bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border)] hover:border-[color:var(--color-accent)] transition-colors"
    >
      {/* Thumbnail */}
      <div className="w-14 h-14 flex-shrink-0 rounded-[var(--radius-md)] overflow-hidden">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="drink-placeholder w-full h-full" data-category={item.category} />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs text-[color:var(--color-accent)] font-medium">Special</span>
        </div>
        <h3 className="text-[15px] font-medium text-[color:var(--color-text)] truncate">
          {item.name}
        </h3>
        <p className="text-sm text-[color:var(--color-text-muted)] truncate">{item.description}</p>
      </div>

      {/* Price */}
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="text-sm font-medium text-[color:var(--color-text)] tabular-nums">
          {formatMoney(item.price)}
        </span>
        {onAdd && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAdd();
            }}
            className="text-xs text-[color:var(--color-accent)] font-medium hover:underline"
          >
            Add
          </button>
        )}
      </div>
    </Link>
  );
}

// Legacy exports for compatibility
export const DrinkCard = DrinkRow;
export const DrinkCardCompact = DrinkRow;

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
