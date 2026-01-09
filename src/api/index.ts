import type { ApiClient } from './ApiClient';
import { MockApiClient } from './MockApiClient';
import { HttpApiClient } from './HttpApiClient';
import { USE_REMOTE_API } from '@/config/flags';

export type { ApiClient, CreateOrderInput, ApiResponse, UpdateSessionInput } from './ApiClient';
export { MockApiClient } from './MockApiClient';
export { HttpApiClient, ApiError } from './HttpApiClient';

// Singleton instance
let apiClientInstance: ApiClient | null = null;

/**
 * Creates or returns the API client instance.
 *
 * Returns MockApiClient by default (demo mode).
 * Set USE_REMOTE_API=true to use HttpApiClient.
 */
export function createApiClient(): ApiClient {
  if (apiClientInstance) {
    return apiClientInstance;
  }

  if (USE_REMOTE_API) {
    apiClientInstance = new HttpApiClient();
  } else {
    apiClientInstance = new MockApiClient();
  }

  return apiClientInstance;
}

/**
 * Get the current API client instance.
 * Creates one if it doesn't exist.
 */
export function getApiClient(): ApiClient {
  return createApiClient();
}

/**
 * Reset the API client (useful for testing)
 */
export function resetApiClient(): void {
  apiClientInstance = null;
}


