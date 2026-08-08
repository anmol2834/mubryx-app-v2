import { apiFetch, ApiResponse } from './apiClient';
import {
  CartResponse,
  AddCartItemPayload,
  UpdateCartItemPayload,
  CheckoutPayload,
  CheckoutResponse,
} from '@/types/cart';

export const cartService = {
  async getCart(): Promise<ApiResponse<CartResponse>> {
    return apiFetch<CartResponse>('cart', { method: 'GET' });
  },

  async addItem(payload: AddCartItemPayload): Promise<ApiResponse<CartResponse>> {
    const body: Record<string, any> = {
      serviceId: payload.serviceId,
      quantity: payload.quantity ?? 1,
    };
    if (payload.specialNotes) body.specialNotes = payload.specialNotes;
    if (payload.options && payload.options.length > 0) body.options = payload.options;

    return apiFetch<CartResponse>('cart/items', {
      method: 'POST',
      body,
    });
  },

  async updateQuantity(
    itemId: string,
    payload: UpdateCartItemPayload,
  ): Promise<ApiResponse<CartResponse>> {
    return apiFetch<CartResponse>(`cart/items/${itemId}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  async removeItem(
    itemId: string,
    expectedVersion?: number,
  ): Promise<ApiResponse<CartResponse>> {
    const url = expectedVersion
      ? `cart/items/${itemId}?expectedVersion=${expectedVersion}`
      : `cart/items/${itemId}`;
    return apiFetch<CartResponse>(url, { method: 'DELETE' });
  },

  async applyCoupon(code: string): Promise<ApiResponse<CartResponse>> {
    return apiFetch<CartResponse>('cart/coupon', {
      method: 'POST',
      body: { code },
    });
  },

  async removeCoupon(): Promise<ApiResponse<CartResponse>> {
    return apiFetch<CartResponse>('cart/coupon', { method: 'DELETE' });
  },

  async checkout(payload: CheckoutPayload): Promise<ApiResponse<CheckoutResponse>> {
    return apiFetch<CheckoutResponse>('checkout', {
      method: 'POST',
      body: payload,
    });
  },
};
