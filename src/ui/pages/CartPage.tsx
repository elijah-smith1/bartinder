import { Link, useParams } from 'react-router-dom';
import { useMenuStore, useCartStore } from '@/stores';
import { Header, Button } from '@/ui/components';
import { formatMoney } from '@/models';

export function CartPage() {
  const { barSlug } = useParams<{ barSlug: string }>();
  const { items: menuItems, getItemById } = useMenuStore();
  const { items: cartItems, updateQuantity, clearCart, getTotalCents } = useCartStore();

  const totalCents = getTotalCents(menuItems);
  const isEmpty = cartItems.length === 0;

  return (
    <div className="min-h-screen safe-bottom">
      <Header showBack backTo={`/b/${barSlug}/menu`} title="Cart" />

      {isEmpty ? (
        <div className="px-4 py-12 text-center">
          <h2 className="text-xl font-semibold text-[color:var(--color-text)] mb-2">
            Your cart is empty
          </h2>
          <p className="text-sm text-[color:var(--color-text-secondary)] mb-6">
            Add some drinks to get started
          </p>
          <div className="space-y-3 max-w-xs mx-auto">
            <Link to={`/b/${barSlug}/match`}>
              <Button fullWidth>Find My Drink</Button>
            </Link>
            <Link to={`/b/${barSlug}/menu`}>
              <Button variant="secondary" fullWidth>
                Browse Menu
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Cart items */}
          <div className="divide-y divide-[color:var(--color-border-subtle)]">
            {cartItems.map((cartItem) => {
              const item = getItemById(cartItem.menuItemId);
              if (!item) return null;

              return (
                <div key={cartItem.menuItemId} className="flex items-center gap-3 px-4 py-3">
                  {/* Thumbnail */}
                  <div className="w-12 h-12 flex-shrink-0 rounded-[var(--radius-md)] overflow-hidden bg-[color:var(--color-bg-muted)]">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="drink-placeholder w-full h-full" data-category={item.category} />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-medium text-[color:var(--color-text)] truncate">
                      {item.name}
                    </h3>
                    <p className="text-sm text-[color:var(--color-text-muted)] tabular-nums">
                      {formatMoney(item.price)}
                    </p>
                    {cartItem.notes && (
                      <p className="text-xs text-[color:var(--color-text-muted)] truncate mt-0.5">
                        {cartItem.notes}
                      </p>
                    )}
                  </div>

                  {/* Quantity */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(cartItem.menuItemId, cartItem.qty - 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] border border-[color:var(--color-border)] text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)]"
                      aria-label="Decrease"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-medium tabular-nums">
                      {cartItem.qty}
                    </span>
                    <button
                      onClick={() => updateQuantity(cartItem.menuItemId, cartItem.qty + 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] border border-[color:var(--color-border)] text-[color:var(--color-text)] hover:bg-[color:var(--color-bg-elevated)]"
                      aria-label="Increase"
                    >
                      +
                    </button>
                  </div>

                  {/* Line total */}
                  <span className="text-sm font-medium text-[color:var(--color-text)] tabular-nums w-16 text-right">
                    {formatMoney({
                      amountCents: item.price.amountCents * cartItem.qty,
                      currency: 'USD',
                    })}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Clear cart */}
          <div className="px-4 py-3 border-t border-[color:var(--color-border-subtle)]">
            <button
              onClick={clearCart}
              className="text-sm text-[color:var(--color-text-muted)] hover:text-red-500"
            >
              Clear cart
            </button>
          </div>

          {/* Checkout bar */}
          <div className="fixed bottom-0 left-0 right-0 bg-[color:var(--color-bg)] border-t border-[color:var(--color-border)] px-4 py-3 safe-bottom">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-[color:var(--color-text-secondary)]">Total</span>
              <span className="text-lg font-semibold text-[color:var(--color-text)] tabular-nums">
                {formatMoney({ amountCents: totalCents, currency: 'USD' })}
              </span>
            </div>

            <Link to={`/b/${barSlug}/checkout`}>
              <Button size="lg" fullWidth>
                Checkout
              </Button>
            </Link>
          </div>

          {/* Spacer for fixed bottom */}
          <div className="h-32" />
        </>
      )}
    </div>
  );
}
