import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMenuStore, useCartStore } from '@/stores';
import { Header, Button } from '@/ui/components';
import { formatMoney } from '@/models';
import { getTagById } from '@/data';

// Dev-only flag - set to true to show recipe details (hidden by default for guests)
const SHOW_RECIPE_DETAILS = false;

export function DrinkDetailPage() {
  const { barSlug, id } = useParams<{ barSlug: string; id: string }>();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const { getItemById, getRecipeById } = useMenuStore();
  const { addItem } = useCartStore();

  const item = id ? getItemById(id) : undefined;
  const recipe = SHOW_RECIPE_DETAILS && item?.recipeId ? getRecipeById(item.recipeId) : undefined;

  if (!item) {
    return (
      <div className="min-h-screen">
        <Header showBack title="Not Found" />
        <div className="p-6 text-center text-[color:var(--color-text-muted)]">
          Drink not found
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem(item.id, quantity, notes || undefined);
    navigate(`/b/${barSlug}/cart`);
  };

  // Get flavor/character tags for display (exclude spirit tags for cleaner display)
  const displayTags = item.tags
    .filter((tw) => !tw.tagId.startsWith('spirit-'))
    .slice(0, 4)
    .map((tw) => getTagById(tw.tagId))
    .filter(Boolean);

  // Check for allergens from recipe
  const allergens = recipe?.allergens || [];

  return (
    <div className="min-h-screen safe-bottom pb-24">
      <Header showBack backTo={`/b/${barSlug}/menu`} title={item.category} />

      {/* Image */}
      <div className="relative aspect-[3/2] bg-[color:var(--color-bg-muted)]">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="drink-placeholder w-full h-full text-5xl" data-category={item.category} />
        )}

        {!item.isAvailable && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-semibold text-lg">Sold Out</span>
          </div>
        )}

        {item.isSpecial && item.isAvailable && (
          <span className="absolute top-3 left-3 px-2 py-1 text-xs font-medium rounded-[var(--radius-sm)] bg-[color:var(--color-accent)] text-[color:var(--color-accent-text)]">
            Special
          </span>
        )}
      </div>

      {/* Content */}
      <div className="px-4 py-5">
        {/* Title and price */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-2xl font-semibold text-[color:var(--color-text)]">{item.name}</h1>
          <span className="text-lg font-medium text-[color:var(--color-text)] tabular-nums flex-shrink-0">
            {formatMoney(item.price)}
          </span>
        </div>

        {/* Tasting notes / description */}
        <p className="text-[color:var(--color-text-secondary)] mb-4 leading-relaxed">
          {item.description}
        </p>

        {/* Tags */}
        {displayTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {displayTags.map((tag) => (
              <span
                key={tag?.id}
                className="px-2.5 py-1 text-sm rounded-[var(--radius-sm)] bg-[color:var(--color-bg-muted)] text-[color:var(--color-text-secondary)]"
              >
                {tag?.emoji && <span className="mr-1">{tag.emoji}</span>}
                {tag?.label}
              </span>
            ))}
          </div>
        )}

        {/* Allergen warnings */}
        {allergens.length > 0 && (
          <p className="text-sm text-[color:var(--color-text-muted)] mb-4">
            Contains: {allergens.join(', ')}
          </p>
        )}

        {/* Availability notice */}
        {!item.isAvailable && (
          <div className="p-3 rounded-[var(--radius-md)] bg-[color:var(--color-bg-muted)] text-sm text-[color:var(--color-text-muted)] mb-4">
            This item is currently unavailable.
          </div>
        )}

        {/* Notes input */}
        {item.isAvailable && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-[color:var(--color-text)] mb-2">
              Special requests
            </label>
            <textarea
              placeholder="Any modifications or notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-20 resize-none text-sm"
            />
          </div>
        )}
      </div>

      {/* Sticky bottom bar */}
      {item.isAvailable && (
        <div className="fixed bottom-0 left-0 right-0 bg-[color:var(--color-bg)] border-t border-[color:var(--color-border)] px-4 py-3 safe-bottom">
          <div className="flex items-center gap-4">
            {/* Quantity */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 flex items-center justify-center rounded-[var(--radius-md)] border border-[color:var(--color-border)] text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)] disabled:opacity-50"
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-8 text-center font-medium tabular-nums">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 flex items-center justify-center rounded-[var(--radius-md)] border border-[color:var(--color-border)] text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)]"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Add button */}
            <Button size="lg" fullWidth onClick={handleAddToCart}>
              Add to Cart · {formatMoney({ amountCents: item.price.amountCents * quantity, currency: 'USD' })}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
