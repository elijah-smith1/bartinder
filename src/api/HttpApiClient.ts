import type { ApiClient, ApiResponse, CreateOrderInput } from './ApiClient';
import type {
  Bar,
  MenuItem,
  Recipe,
  CustomerSession,
  Order,
  OrderStatus,
  ID,
} from '@/models';
import { API_BASE_URL, requireRemoteApi } from '@/config/flags';

/**
 * HTTP API Client implementation for production use.
 *
 * SCAFFOLD ONLY - This implementation shows the expected API structure.
 * You must implement the corresponding backend endpoints.
 *
 * Expected endpoints:
 * - GET  /bars/:slug              -> Bar
 * - GET  /bars/:barId/menu        -> MenuItem[]
 * - GET  /bars/:barId/recipes     -> Recipe[]
 * - POST /sessions                -> CustomerSession
 * - GET  /sessions/:id            -> CustomerSession
 * - PATCH /sessions/:id           -> CustomerSession
 * - POST /orders                  -> Order
 * - GET  /orders/:id              -> Order
 * - PATCH /orders/:id/status      -> Order
 * - GET  /sessions/:id/orders     -> Order[]
 */
export class HttpApiClient implements ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    requireRemoteApi();
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        (error as { message?: string }).message || 'Request failed'
      );
    }

    const result = (await response.json()) as ApiResponse<T>;

    if (!result.success && result.error) {
      throw new ApiError(400, result.error.message, result.error.code);
    }

    return result.data as T;
  }

  // Bar operations
  async getBarBySlug(slug: string): Promise<Bar | null> {
    try {
      return await this.request<Bar>(`/bars/${slug}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // Menu operations
  async getMenu(barId: ID): Promise<MenuItem[]> {
    return this.request<MenuItem[]>(`/bars/${barId}/menu`);
  }

  async getRecipes(barId: ID): Promise<Recipe[]> {
    return this.request<Recipe[]>(`/bars/${barId}/recipes`);
  }

  // Session operations
  async createSession(barId: ID): Promise<CustomerSession> {
    return this.request<CustomerSession>('/sessions', {
      method: 'POST',
      body: JSON.stringify({ barId }),
    });
  }

  async getSession(sessionId: ID): Promise<CustomerSession | null> {
    try {
      return await this.request<CustomerSession>(`/sessions/${sessionId}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async updateSession(
    sessionId: ID,
    patch: Partial<Pick<CustomerSession, 'preferences' | 'swipeHistory'>>
  ): Promise<CustomerSession> {
    return this.request<CustomerSession>(`/sessions/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  }

  // Order operations
  async createOrder(input: CreateOrderInput): Promise<Order> {
    return this.request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async getOrder(orderId: ID): Promise<Order | null> {
    try {
      return await this.request<Order>(`/orders/${orderId}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async setOrderStatus(orderId: ID, status: OrderStatus): Promise<Order> {
    return this.request<Order>(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async listOrdersForSession(sessionId: ID): Promise<Order[]> {
    return this.request<Order[]>(`/sessions/${sessionId}/orders`);
  }
}

/**
 * Custom API error class for HTTP errors
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}


