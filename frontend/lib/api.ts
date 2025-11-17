import type { Restaurant, User, Cart, CheckoutRequest, OrderResponse } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'An error occurred' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Restaurant endpoints
  searchRestaurants: async (location: string): Promise<{ restaurants: Restaurant[]; count: number }> => {
    return fetchAPI(`/api/restaurants?location=${encodeURIComponent(location)}`);
  },

  // User endpoints
  createUser: async (name: string, address: string): Promise<User> => {
    return fetchAPI('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name, address }),
    });
  },

  getUser: async (userId: number): Promise<User> => {
    return fetchAPI(`/api/users/${userId}`);
  },

  // Cart endpoints
  selectRestaurant: async (userId: number, restaurantId: number): Promise<{ message: string; restaurant: Restaurant }> => {
    return fetchAPI('/api/cart/select-restaurant', {
      method: 'POST',
      body: JSON.stringify({ userId, restaurantId }),
    });
  },

  addItemToCart: async (userId: number, itemCode: string): Promise<{ message: string; cart: Cart }> => {
    return fetchAPI('/api/cart/add-item', {
      method: 'POST',
      body: JSON.stringify({ userId, itemCode }),
    });
  },

  getCart: async (userId: number): Promise<Cart> => {
    return fetchAPI(`/api/cart/${userId}`);
  },

  // Checkout endpoint
  checkout: async (checkoutData: CheckoutRequest): Promise<OrderResponse> => {
    return fetchAPI('/api/checkout', {
      method: 'POST',
      body: JSON.stringify(checkoutData),
    });
  },

  // Health check
  healthCheck: async (): Promise<{ status: string; service: string }> => {
    return fetchAPI('/health');
  },
};
