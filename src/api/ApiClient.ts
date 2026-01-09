import type {
  Bar,
  MenuItem,
  Recipe,
  CustomerSession,
  CustomerPreferences,
  Order,
  OrderStatus,
  CartItem,
  PaymentFlow,
  CustomerLabel,
  ID,
} from '@/models';

/**
 * API Client interface defining all backend operations.
 *
 * This interface is the contract between the frontend and backend.
 * Two implementations are provided:
 * 1. MockApiClient - Uses local data + localStorage (for demo)
 * 2. HttpApiClient - Uses fetch to call real backend (scaffold only)
 *
 * To switch implementations, modify USE_REMOTE_API in config/flags.ts
 */
export interface ApiClient {
  // Bar operations
  getBarBySlug(slug: string): Promise<Bar | null>;

  // Menu operations
  getMenu(barId: ID): Promise<MenuItem[]>;
  getRecipes(barId: ID): Promise<Recipe[]>;

  // Session operations
  createSession(barId: ID): Promise<CustomerSession>;
  getSession(sessionId: ID): Promise<CustomerSession | null>;
  updateSession(
    sessionId: ID,
    patch: Partial<Pick<CustomerSession, 'preferences' | 'swipeHistory'>>
  ): Promise<CustomerSession>;

  // Order operations
  createOrder(input: CreateOrderInput): Promise<Order>;
  getOrder(orderId: ID): Promise<Order | null>;
  setOrderStatus(orderId: ID, status: OrderStatus): Promise<Order>;
  listOrdersForSession(sessionId: ID): Promise<Order[]>;
}

// Input types for API operations
export interface CreateOrderInput {
  barId: ID;
  sessionId: ID;
  items: CartItem[];
  paymentFlow: PaymentFlow;
  customerLabel?: CustomerLabel;
}

// Response types for HTTP API (used by HttpApiClient)
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

// Session update input
export interface UpdateSessionInput {
  preferences?: CustomerPreferences;
  addSwipe?: {
    menuItemId: ID;
    direction: 'left' | 'right';
  };
}


