import type { ApiClient, CreateOrderInput } from './ApiClient';
import type {
  Bar,
  MenuItem,
  Recipe,
  CustomerSession,
  Order,
  OrderStatus,
  ID,
} from '@/models';
import { createEmptySession } from '@/models';
import { getBarBySlug, MENU_ITEMS, RECIPES } from '@/data';

/**
 * Mock API Client implementation for demo purposes.
 * Uses local data files and localStorage for persistence.
 */
export class MockApiClient implements ApiClient {
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Storage keys
  private getSessionKey(sessionId: string): string {
    return `bartinder_session_${sessionId}`;
  }

  private getOrderKey(orderId: string): string {
    return `bartinder_order_${orderId}`;
  }

  private getSessionOrdersKey(sessionId: string): string {
    return `bartinder_session_orders_${sessionId}`;
  }

  // Bar operations
  async getBarBySlug(slug: string): Promise<Bar | null> {
    // Simulate network delay for realism
    await this.delay(50);
    return getBarBySlug(slug) ?? null;
  }

  // Menu operations
  async getMenu(barId: ID): Promise<MenuItem[]> {
    await this.delay(50);
    // Filter menu items by barId
    return MENU_ITEMS.filter((item) => item.barId === barId);
  }

  async getRecipes(_barId: ID): Promise<Recipe[]> {
    await this.delay(50);
    // Return all recipes (in production, filter by barId)
    return RECIPES;
  }

  // Session operations
  async createSession(barId: ID): Promise<CustomerSession> {
    await this.delay(50);
    const sessionId = this.generateId();
    const session = createEmptySession(sessionId, barId);

    localStorage.setItem(this.getSessionKey(sessionId), JSON.stringify(session));

    return session;
  }

  async getSession(sessionId: ID): Promise<CustomerSession | null> {
    await this.delay(20);
    const stored = localStorage.getItem(this.getSessionKey(sessionId));
    if (!stored) return null;

    try {
      return JSON.parse(stored) as CustomerSession;
    } catch {
      return null;
    }
  }

  async updateSession(
    sessionId: ID,
    patch: Partial<Pick<CustomerSession, 'preferences' | 'swipeHistory'>>
  ): Promise<CustomerSession> {
    await this.delay(20);
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    const updated: CustomerSession = {
      ...session,
      ...(patch.preferences && { preferences: patch.preferences }),
      ...(patch.swipeHistory && { swipeHistory: patch.swipeHistory }),
    };

    localStorage.setItem(this.getSessionKey(sessionId), JSON.stringify(updated));
    return updated;
  }

  // Order operations
  async createOrder(input: CreateOrderInput): Promise<Order> {
    await this.delay(100);
    const orderId = this.generateId();

    const order: Order = {
      id: orderId,
      barId: input.barId,
      sessionId: input.sessionId,
      items: input.items,
      status: 'submitted',
      createdAt: Date.now(),
      paymentFlow: input.paymentFlow,
      customerLabel: input.customerLabel,
    };

    // Save order
    localStorage.setItem(this.getOrderKey(orderId), JSON.stringify(order));

    // Add to session orders list
    const sessionOrdersKey = this.getSessionOrdersKey(input.sessionId);
    const existingOrderIds = this.getStoredArray<string>(sessionOrdersKey);
    existingOrderIds.push(orderId);
    localStorage.setItem(sessionOrdersKey, JSON.stringify(existingOrderIds));

    return order;
  }

  async getOrder(orderId: ID): Promise<Order | null> {
    await this.delay(20);
    const stored = localStorage.getItem(this.getOrderKey(orderId));
    if (!stored) return null;

    try {
      return JSON.parse(stored) as Order;
    } catch {
      return null;
    }
  }

  async setOrderStatus(orderId: ID, status: OrderStatus): Promise<Order> {
    await this.delay(50);
    const order = await this.getOrder(orderId);
    if (!order) {
      throw new Error(`Order not found: ${orderId}`);
    }

    const updated: Order = {
      ...order,
      status,
    };

    localStorage.setItem(this.getOrderKey(orderId), JSON.stringify(updated));
    return updated;
  }

  async listOrdersForSession(sessionId: ID): Promise<Order[]> {
    await this.delay(50);
    const sessionOrdersKey = this.getSessionOrdersKey(sessionId);
    const orderIds = this.getStoredArray<string>(sessionOrdersKey);

    const orders: Order[] = [];
    for (const orderId of orderIds) {
      const order = await this.getOrder(orderId);
      if (order) {
        orders.push(order);
      }
    }

    return orders.sort((a, b) => b.createdAt - a.createdAt);
  }

  // Helper methods
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getStoredArray<T>(key: string): T[] {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    try {
      return JSON.parse(stored) as T[];
    } catch {
      return [];
    }
  }
}


