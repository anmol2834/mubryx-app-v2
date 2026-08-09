import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AddCartItemPayload, CartItem, CartResponse } from '@/types/cart';

/**
 * Client-side Cart Mutations Hook.
 * Manages TanStack Query ['cart'] state directly in memory while backend CartModule is pending.
 * Prevents 404 network errors and unwanted catalog re-fetches.
 */
export function useCartMutations() {
  const queryClient = useQueryClient();

  const addItemMutation = useMutation({
    mutationFn: async (payload: AddCartItemPayload & { serviceData?: any }) => {
      const currentCart = queryClient.getQueryData<CartResponse>(['cart']);
      const existingItems = currentCart?.items ?? [];

      const foundIndex = existingItems.findIndex(
        i => i.id === payload.serviceId || i.service?.id === payload.serviceId
      );
      let newItems: CartItem[];

      if (foundIndex >= 0) {
        newItems = existingItems.map((item, idx) =>
          idx === foundIndex
            ? {
                ...item,
                quantity: item.quantity + (payload.quantity ?? 1),
                pricing: {
                  ...item.pricing,
                  lineTotal: item.pricing.unitPrice * (item.quantity + (payload.quantity ?? 1)),
                },
              }
            : item
        );
      } else {
        const sData = payload.serviceData || {};
        const unitPrice = sData.price ?? 499;
        const newItem: CartItem = {
          id: payload.serviceId,
          quantity: payload.quantity ?? 1,
          options: [],
          service: {
            id: payload.serviceId,
            title: sData.name || sData.title || 'Service',
            description: sData.description || 'Professional home service',
            image: sData.image,
            duration: sData.duration || '45 mins',
          },
          pricing: {
            listPrice: sData.originalPrice ?? unitPrice,
            unitPrice,
            lineTotal: unitPrice * (payload.quantity ?? 1),
          },
        };
        newItems = [...existingItems, newItem];
      }

      const subtotal = newItems.reduce((sum, item) => sum + item.pricing.lineTotal, 0);
      const updatedCart: CartResponse = {
        cartId: currentCart?.cartId ?? 'local_cart',
        status: 'ACTIVE',
        version: (currentCart?.version ?? 0) + 1,
        lastActivityAt: new Date().toISOString(),
        items: newItems,
        appliedCoupon: currentCart?.appliedCoupon ?? null,
        summary: {
          subtotal,
          discount: 0,
          taxableAmount: subtotal,
          tax: Math.round(subtotal * 0.05),
          platformFee: 49,
          total: subtotal + Math.round(subtotal * 0.05) + 49,
        },
      };

      queryClient.setQueryData(['cart'], updatedCart);
      return updatedCart;
    },
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number; expectedVersion?: number }) => {
      const currentCart = queryClient.getQueryData<CartResponse>(['cart']);
      if (!currentCart) return null;

      const newItems = currentCart.items
        .map(item =>
          item.id === itemId
            ? {
                ...item,
                quantity,
                pricing: {
                  ...item.pricing,
                  lineTotal: item.pricing.unitPrice * quantity,
                },
              }
            : item
        )
        .filter(item => item.quantity > 0);

      const subtotal = newItems.reduce((sum, item) => sum + item.pricing.lineTotal, 0);
      const updatedCart: CartResponse = {
        ...currentCart,
        version: currentCart.version + 1,
        items: newItems,
        summary: {
          subtotal,
          discount: 0,
          taxableAmount: subtotal,
          tax: Math.round(subtotal * 0.05),
          platformFee: newItems.length > 0 ? 49 : 0,
          total: newItems.length > 0 ? subtotal + Math.round(subtotal * 0.05) + 49 : 0,
        },
      };

      queryClient.setQueryData(['cart'], updatedCart);
      return updatedCart;
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async ({ itemId }: { itemId: string; expectedVersion?: number }) => {
      const currentCart = queryClient.getQueryData<CartResponse>(['cart']);
      if (!currentCart) return null;

      const newItems = currentCart.items.filter(item => item.id !== itemId);
      const subtotal = newItems.reduce((sum, item) => sum + item.pricing.lineTotal, 0);
      const updatedCart: CartResponse = {
        ...currentCart,
        version: currentCart.version + 1,
        items: newItems,
        summary: {
          subtotal,
          discount: 0,
          taxableAmount: subtotal,
          tax: Math.round(subtotal * 0.05),
          platformFee: newItems.length > 0 ? 49 : 0,
          total: newItems.length > 0 ? subtotal + Math.round(subtotal * 0.05) + 49 : 0,
        },
      };

      queryClient.setQueryData(['cart'], updatedCart);
      return updatedCart;
    },
  });

  const applyCouponMutation = useMutation({
    mutationFn: async (_code: string) => {
      return null;
    },
  });

  const removeCouponMutation = useMutation({
    mutationFn: async () => {
      return null;
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async (_payload: any) => {
      queryClient.setQueryData(['cart'], null);
      return {
        message: 'Booking confirmed',
        booking: {
          id: 'bk_local_123',
          userId: 'user_local',
          items: [],
          total: 0,
        } as any,
      };
    },
  });

  return {
    addItem: addItemMutation,
    updateQuantity: updateQuantityMutation,
    removeItem: removeItemMutation,
    applyCoupon: applyCouponMutation,
    removeCoupon: removeCouponMutation,
    checkout: checkoutMutation,
  };
}
