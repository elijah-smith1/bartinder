import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, MenuItem } from '@/models';

interface CartState {
  items: CartItem[];
  barId: string | null;

  // Actions
  setBarId: (barId: string) => void;
  addItem: (menuItemId: string, qty?: number, notes?: string) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, qty: number) => void;
  updateNotes: (menuItemId: string, notes: string) => void;
  clearCart: () => void;

  // Computed helpers
  getItemCount: () => number;
  getTotalCents: (menuItems: MenuItem[]) => number;
  getCartItem: (menuItemId: string) => CartItem | undefined;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      barId: null,

      setBarId: (barId: string) => {
        const { barId: currentBarId } = get();
        // Clear cart if switching bars
        if (currentBarId && currentBarId !== barId) {
          set({ items: [], barId });
        } else {
          set({ barId });
        }
      },

      addItem: (menuItemId: string, qty = 1, notes?: string) => {
        const { items } = get();
        const existing = items.find((i) => i.menuItemId === menuItemId);

        if (existing) {
          set({
            items: items.map((i) =>
              i.menuItemId === menuItemId
                ? { ...i, qty: i.qty + qty, notes: notes ?? i.notes }
                : i
            ),
          });
        } else {
          set({
            items: [...items, { menuItemId, qty, notes }],
          });
        }
      },

      removeItem: (menuItemId: string) => {
        set({
          items: get().items.filter((i) => i.menuItemId !== menuItemId),
        });
      },

      updateQuantity: (menuItemId: string, qty: number) => {
        if (qty <= 0) {
          get().removeItem(menuItemId);
          return;
        }

        set({
          items: get().items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, qty } : i
          ),
        });
      },

      updateNotes: (menuItemId: string, notes: string) => {
        set({
          items: get().items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, notes } : i
          ),
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.qty, 0);
      },

      getTotalCents: (menuItems: MenuItem[]) => {
        const menuMap = new Map(menuItems.map((m) => [m.id, m]));
        return get().items.reduce((sum, item) => {
          const menuItem = menuMap.get(item.menuItemId);
          return sum + (menuItem?.price.amountCents ?? 0) * item.qty;
        }, 0);
      },

      getCartItem: (menuItemId: string) => {
        return get().items.find((i) => i.menuItemId === menuItemId);
      },
    }),
    {
      name: 'bartinder_cart',
      partialize: (state) => ({ items: state.items, barId: state.barId }),
    }
  )
);


