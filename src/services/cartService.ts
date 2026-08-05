import { apiClient, ApiResponse } from './apiClient';
import {
  CartResponse,
  AddCartItemPayload,
  UpdateCartItemPayload,
  CheckoutPayload,
  CheckoutResponse,
} from '@/types/cart';

export const cartService = {
  async getCart(): Promise<ApiResponse<CartResponse>> {
    return apiClient.get<CartResponse>('/cart');
  },

  async addItem(payload: AddCartItemPayload): Promise<ApiResponse<CartResponse>> {
    return apiClient.post<CartResponse>('/cart/items', payload);
  },

  async updateQuantity(
    itemId: string,
    payload: UpdateCartItemPayload,
  ): Promise<ApiResponse<CartResponse>> {
    return apiClient.patch<CartResponse>(`/cart/items/${itemId}`, payload);
  },

  async removeItem(
    itemId: string,
    expectedVersion?: number,
  ): Promise<ApiResponse<CartResponse>> {
    const url = expectedVersion
      ? `/cart/items/${itemId}?expectedVersion=${expectedVersion}`
      : `/cart/items/${itemId}`;
    return apiClient.delete<CartResponse>(url);
  },

  async applyCoupon(code: string): Promise<ApiResponse<CartResponse>> {
    return apiClient.post<CartResponse>('/cart/coupon', { code });
  },

  async removeCoupon(): Promise<ApiResponse<CartResponse>> {
    return apiClient.delete<CartResponse>('/cart/coupon');
  },

  async checkout(payload: CheckoutPayload): Promise<ApiResponse<CheckoutResponse>> {
    return apiClient.post<CheckoutResponse>('/checkout', payload);
  },
};
