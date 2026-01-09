import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMenuStore, useCartStore, useSessionStore, useOrderStore, useBrandingStore } from '@/stores';
import { Header, Button } from '@/ui/components';
import { formatMoney, type PaymentFlow } from '@/models';

export function CheckoutPage() {
  const { barSlug } = useParams<{ barSlug: string }>();
  const navigate = useNavigate();

  const { items: menuItems } = useMenuStore();
  const { items: cartItems, getTotalCents, clearCart } = useCartStore();
  const { session } = useSessionStore();
  const { createOrder, isCreating } = useOrderStore();
  const { currentBar } = useBrandingStore();

  const [paymentFlow, setPaymentFlow] = useState<PaymentFlow | null>(null);
  const [name, setName] = useState('');
  const [table, setTable] = useState('');

  const totalCents = getTotalCents(menuItems);

  const handleSubmitOrder = async () => {
    if (!session || !currentBar || !paymentFlow) return;

    try {
      const order = await createOrder({
        barId: currentBar.id,
        sessionId: session.id,
        items: cartItems,
        paymentFlow,
        customerLabel: {
          name: name || undefined,
          table: table || undefined,
        },
      });

      clearCart();
      navigate(`/b/${barSlug}/order/${order.id}`);
    } catch (error) {
      console.error('Failed to create order:', error);
    }
  };

  // Step 1: Choose payment method
  if (!paymentFlow) {
    return (
      <div className="min-h-screen safe-bottom">
        <Header showBack backTo={`/b/${barSlug}/cart`} title="Checkout" />

        <div className="px-4 py-6">
          <h2 className="text-lg font-semibold text-[color:var(--color-text)] mb-4">
            How would you like to pay?
          </h2>

          <div className="space-y-3">
            <button
              onClick={() => setPaymentFlow('tab')}
              className="w-full p-4 text-left rounded-[var(--radius-lg)] border border-[color:var(--color-border)] hover:border-[color:var(--color-accent)] transition-colors"
            >
              <h3 className="font-medium text-[color:var(--color-text)] mb-0.5">Start a Tab</h3>
              <p className="text-sm text-[color:var(--color-text-secondary)]">
                Pay when you're ready to leave
              </p>
            </button>

            <button
              onClick={() => setPaymentFlow('pay_now')}
              className="w-full p-4 text-left rounded-[var(--radius-lg)] border border-[color:var(--color-border)] hover:border-[color:var(--color-accent)] transition-colors"
            >
              <h3 className="font-medium text-[color:var(--color-text)] mb-0.5">Pay Now</h3>
              <p className="text-sm text-[color:var(--color-text-secondary)]">
                Complete payment immediately
              </p>
            </button>
          </div>

          {/* Order summary */}
          <div className="mt-6 p-4 rounded-[var(--radius-md)] bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border-subtle)]">
            <div className="flex justify-between text-sm">
              <span className="text-[color:var(--color-text-secondary)]">
                {cartItems.length} item{cartItems.length !== 1 ? 's' : ''}
              </span>
              <span className="font-medium text-[color:var(--color-text)] tabular-nums">
                {formatMoney({ amountCents: totalCents, currency: 'USD' })}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Enter details
  return (
    <div className="min-h-screen safe-bottom pb-24">
      <Header
        showBack
        backTo={`/b/${barSlug}/checkout`}
        title={paymentFlow === 'tab' ? 'Start a Tab' : 'Pay Now'}
      />

      <div className="px-4 py-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[color:var(--color-text)] mb-2">
              Your name
            </label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full"
              autoComplete="name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[color:var(--color-text)] mb-2">
              Table number <span className="text-[color:var(--color-text-muted)] font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g., 12"
              value={table}
              onChange={(e) => setTable(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {paymentFlow === 'pay_now' && (
          <div className="mt-6 p-4 rounded-[var(--radius-md)] bg-[color:var(--color-bg-muted)] border border-[color:var(--color-border-subtle)]">
            <p className="text-sm text-[color:var(--color-text-muted)]">
              Demo mode: No real payment will be processed.
            </p>
          </div>
        )}
      </div>

      {/* Submit bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-[color:var(--color-bg)] border-t border-[color:var(--color-border)] px-4 py-3 safe-bottom">
        <Button
          size="lg"
          fullWidth
          onClick={handleSubmitOrder}
          isLoading={isCreating}
          disabled={paymentFlow === 'tab' && !name.trim()}
        >
          {paymentFlow === 'tab' ? 'Place Order' : 'Pay'} · {formatMoney({ amountCents: totalCents, currency: 'USD' })}
        </Button>
      </div>
    </div>
  );
}
