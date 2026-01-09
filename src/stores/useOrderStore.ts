import { create } from 'zustand';
import type { Order, OrderStatus, CartItem, PaymentFlow, CustomerLabel } from '@/models';
import { getApiClient } from '@/api';
import { DEMO_MODE } from '@/config/flags';

interface OrderState {
  // Current order being viewed/created
  currentOrder: Order | null;
  isCreating: boolean;
  isLoading: boolean;
  error: string | null;

  // Order history for session
  orders: Order[];

  // Demo controls
  demoStaffMode: boolean;

  // Actions
  createOrder: (params: CreateOrderParams) => Promise<Order>;
  loadOrder: (orderId: string) => Promise<void>;
  loadOrdersForSession: (sessionId: string) => Promise<void>;
  setOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  toggleDemoStaffMode: () => void;
  startOrderSimulation: (orderId: string) => void;
}

interface CreateOrderParams {
  barId: string;
  sessionId: string;
  items: CartItem[];
  paymentFlow: PaymentFlow;
  customerLabel?: CustomerLabel;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  currentOrder: null,
  isCreating: false,
  isLoading: false,
  error: null,
  orders: [],
  demoStaffMode: false,

  createOrder: async (params: CreateOrderParams) => {
    set({ isCreating: true, error: null });

    try {
      const api = getApiClient();
      const order = await api.createOrder(params);
      set({ currentOrder: order, isCreating: false });

      // Auto-start simulation in demo mode
      if (DEMO_MODE) {
        get().startOrderSimulation(order.id);
      }

      return order;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create order',
        isCreating: false,
      });
      throw error;
    }
  },

  loadOrder: async (orderId: string) => {
    set({ isLoading: true, error: null });

    try {
      const api = getApiClient();
      const order = await api.getOrder(orderId);
      set({ currentOrder: order, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load order',
        isLoading: false,
      });
    }
  },

  loadOrdersForSession: async (sessionId: string) => {
    try {
      const api = getApiClient();
      const orders = await api.listOrdersForSession(sessionId);
      set({ orders });
    } catch {
      // Silently fail for order history
    }
  },

  setOrderStatus: async (orderId: string, status: OrderStatus) => {
    try {
      const api = getApiClient();
      const order = await api.setOrderStatus(orderId, status);
      set({ currentOrder: order });

      // Update in orders list
      set({
        orders: get().orders.map((o) => (o.id === orderId ? order : o)),
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update order',
      });
    }
  },

  toggleDemoStaffMode: () => {
    set({ demoStaffMode: !get().demoStaffMode });
  },

  startOrderSimulation: (orderId: string) => {
    const { demoStaffMode } = get();

    // If staff mode is on, complete immediately
    if (demoStaffMode) {
      get().setOrderStatus(orderId, 'ready');
      return;
    }

    // Simulate order progression
    const transitions: { status: OrderStatus; delay: number }[] = [
      { status: 'in_progress', delay: 3000 },
      { status: 'ready', delay: 8000 },
    ];

    let currentDelay = 0;
    for (const { status, delay } of transitions) {
      currentDelay += delay;
      setTimeout(() => {
        const { currentOrder } = get();
        // Only update if still viewing this order and not cancelled
        if (
          currentOrder?.id === orderId &&
          currentOrder.status !== 'cancelled' &&
          currentOrder.status !== 'ready' &&
          currentOrder.status !== 'completed'
        ) {
          get().setOrderStatus(orderId, status);
        }
      }, currentDelay);
    }
  },
}));


