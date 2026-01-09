/**
 * Feature flags for controlling API and service behavior.
 *
 * IMPORTANT: For the demo, all paid services are DISABLED.
 * To enable real API calls:
 * 1. Set USE_REMOTE_API to true
 * 2. Set VITE_API_BASE_URL environment variable
 * 3. Implement the HttpApiClient endpoints
 */

// Use remote HTTP API instead of mock
export const USE_REMOTE_API = import.meta.env.VITE_USE_REMOTE_API === 'true' || false;

// Enable Square payment integration
// TODO: Implement Square SDK integration when ready
export const USE_SQUARE = import.meta.env.VITE_USE_SQUARE === 'true' || false;

// Enable OpenAI for enhanced matching/recommendations
// TODO: Implement OpenAI integration when ready
export const USE_OPENAI = import.meta.env.VITE_USE_OPENAI === 'true' || false;

// Demo mode: enables staff controls and simulated order progression
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

// API base URL for remote API calls
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// Guard functions to block paid service paths
export function requireRemoteApi(): void {
  if (!USE_REMOTE_API) {
    throw new Error('Remote API is disabled. Set USE_REMOTE_API=true to enable.');
  }
}

export function requireSquare(): void {
  if (!USE_SQUARE) {
    throw new Error('Square integration is disabled. Set USE_SQUARE=true to enable.');
  }
}

export function requireOpenAI(): void {
  if (!USE_OPENAI) {
    throw new Error('OpenAI integration is disabled. Set USE_OPENAI=true to enable.');
  }
}


