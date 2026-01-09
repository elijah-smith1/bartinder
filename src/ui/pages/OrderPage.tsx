import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useOrderStore, useMenuStore } from '@/stores';
import { Header, Button } from '@/ui/components';
import { formatMoney, ORDER_STATUS_LABELS, type OrderStatus } from '@/models';
import { DEMO_MODE } from '@/config/flags';

const STATUS_STEPS: OrderStatus[] = ['submitted', 'in_progress', 'ready'];

export function OrderPage() {
  const { barSlug, orderId } = useParams<{ barSlug: string; orderId: string }>();
  const { currentOrder, loadOrder, isLoading, setOrderStatus, demoStaffMode } = useOrderStore();
  const { getItemById } = useMenuStore();

  useEffect(() => {
    if (orderId) {
      loadOrder(orderId);
    }
  }, [orderId, loadOrder]);

  if (isLoading || !currentOrder) {
    return (
      <div className="min-h-screen">
        <Header showBack backTo={`/b/${barSlug}`} title="Order" />
        <div className="p-6 text-center">
          <p className="text-sm text-[color:var(--color-text-muted)]">Loading...</p>
        </div>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.indexOf(currentOrder.status);
  const totalCents = currentOrder.items.reduce((sum, item) => {
    const menuItem = getItemById(item.menuItemId);
    return sum + (menuItem?.price.amountCents ?? 0) * item.qty;
  }, 0);

  return (
    <div className="min-h-screen safe-bottom">
      <Header showBack backTo={`/b/${barSlug}`} title="Order Status" />

      <div className="px-4 py-6">
        {/* Current status */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border)] mb-4">
            <StatusIcon status={currentOrder.status} />
          </div>
          <h2 className="text-xl font-semibold text-[color:var(--color-text)] mb-1">
            {ORDER_STATUS_LABELS[currentOrder.status]}
          </h2>
          {currentOrder.customerLabel?.name && (
            <p className="text-sm text-[color:var(--color-text-secondary)]">
              for {currentOrder.customerLabel.name}
              {currentOrder.customerLabel.table && ` · Table ${currentOrder.customerLabel.table}`}
            </p>
          )}
        </div>

        {/* Progress steps */}
        <div className="flex items-center justify-between mb-8 px-4">
          {STATUS_STEPS.map((status, index) => {
            const isComplete = currentStepIndex >= index;
            const isCurrent = currentStepIndex === index;

            return (
              <div key={status} className="flex flex-col items-center flex-1">
                <div className="relative flex items-center w-full">
                  {index > 0 && (
                    <div
                      className={`absolute left-0 right-1/2 h-0.5 -translate-x-1/2 ${
                        currentStepIndex >= index
                          ? 'bg-[color:var(--color-accent)]'
                          : 'bg-[color:var(--color-border)]'
                      }`}
                    />
                  )}
                  {index < STATUS_STEPS.length - 1 && (
                    <div
                      className={`absolute left-1/2 right-0 h-0.5 translate-x-1/2 ${
                        currentStepIndex > index
                          ? 'bg-[color:var(--color-accent)]'
                          : 'bg-[color:var(--color-border)]'
                      }`}
                    />
                  )}
                  <div
                    className={`
                      relative z-10 mx-auto w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                      ${isComplete
                        ? 'bg-[color:var(--color-accent)] text-[color:var(--color-accent-text)]'
                        : 'bg-[color:var(--color-bg-elevated)] border border-[color:var(--color-border)] text-[color:var(--color-text-muted)]'
                      }
                      ${isCurrent ? 'ring-2 ring-[color:var(--color-accent)] ring-offset-2 ring-offset-[color:var(--color-bg)]' : ''}
                    `}
                  >
                    {isComplete ? '✓' : index + 1}
                  </div>
                </div>
                <span className={`text-xs mt-2 ${isComplete ? 'text-[color:var(--color-text)]' : 'text-[color:var(--color-text-muted)]'}`}>
                  {ORDER_STATUS_LABELS[status]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Order details */}
        <div className="rounded-[var(--radius-lg)] border border-[color:var(--color-border)] overflow-hidden mb-6">
          <div className="px-4 py-3 bg-[color:var(--color-bg-elevated)] border-b border-[color:var(--color-border-subtle)]">
            <h3 className="text-sm font-medium text-[color:var(--color-text)]">Order Details</h3>
          </div>
          <div className="divide-y divide-[color:var(--color-border-subtle)]">
            {currentOrder.items.map((item) => {
              const menuItem = getItemById(item.menuItemId);
              if (!menuItem) return null;

              return (
                <div key={item.menuItemId} className="flex justify-between px-4 py-3">
                  <span className="text-sm text-[color:var(--color-text)]">
                    {item.qty}× {menuItem.name}
                  </span>
                  <span className="text-sm text-[color:var(--color-text-secondary)] tabular-nums">
                    {formatMoney({ amountCents: menuItem.price.amountCents * item.qty, currency: 'USD' })}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between px-4 py-3 bg-[color:var(--color-bg-elevated)] border-t border-[color:var(--color-border-subtle)]">
            <span className="text-sm font-medium text-[color:var(--color-text)]">Total</span>
            <span className="text-sm font-medium text-[color:var(--color-text)] tabular-nums">
              {formatMoney({ amountCents: totalCents, currency: 'USD' })}
            </span>
          </div>
        </div>

        {/* Demo staff controls */}
        {DEMO_MODE && demoStaffMode && currentOrder.status !== 'ready' && currentOrder.status !== 'completed' && (
          <div className="p-4 rounded-[var(--radius-md)] bg-amber-500/10 border border-amber-500/20 mb-6">
            <p className="text-xs text-amber-600 mb-2 font-medium">Demo Staff Controls</p>
            <div className="flex gap-2">
              {currentOrder.status === 'submitted' && (
                <Button size="sm" variant="secondary" onClick={() => orderId && setOrderStatus(orderId, 'in_progress')}>
                  Start Preparing
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={() => orderId && setOrderStatus(orderId, 'ready')}>
                Mark Ready
              </Button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Link to={`/b/${barSlug}/menu`}>
            <Button variant="secondary" fullWidth>
              Order More
            </Button>
          </Link>
          <Link to={`/b/${barSlug}`}>
            <Button variant="ghost" fullWidth>
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Order ID */}
        <p className="text-center text-xs text-[color:var(--color-text-muted)] mt-6">
          Order #{currentOrder.id.slice(-8)}
        </p>
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'submitted':
      return <span className="text-2xl">📥</span>;
    case 'in_progress':
      return <span className="text-2xl">🍹</span>;
    case 'ready':
      return <span className="text-2xl">✅</span>;
    case 'completed':
      return <span className="text-2xl">🎉</span>;
    default:
      return <span className="text-2xl">📋</span>;
  }
}
