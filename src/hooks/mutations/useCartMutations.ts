import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '@/services/cartService';
import { AddCartItemPayload, CartResponse } from '@/types/cart';

export function useCartMutations() {
  const queryClient = useQueryClient();

  const handleOptimisticUpdateError = (err: any, variables: any, context: any) => {
    // Rollback to snapshot on error
    if (context?.previousCart) {
      queryClient.setQueryData(['cart'], context.previousCart);
    }
    // If backend returns a 409 Conflict (version mismatch), invalidate the cart to fetch fresh data
    if (err?.apiError?.statusCode === 409) {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    }
  };

  const handleSettled = () => {
    queryClient.invalidateQueries({ queryKey: ['cart'] });
  };

  const addItemMutation = useMutation({
    mutationFn: async (payload: AddCartItemPayload) => {
      const res = await cartService.addItem(payload);
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ['cart'] });
      const previousCart = queryClient.getQueryData<CartResponse>(['cart']);
      
      // We don't necessarily update the cart optimistically here because we don't have the full service details (pricing, options) on the client to recreate the complex cart item.
      // But we can return the previous cart for rollback.
      return { previousCart };
    },
    onError: handleOptimisticUpdateError,
    onSettled: handleSettled,
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity, expectedVersion }: { itemId: string; quantity: number; expectedVersion?: number }) => {
      const res = await cartService.updateQuantity(itemId, { quantity, expectedVersion });
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onMutate: async ({ itemId, quantity }) => {
      await queryClient.cancelQueries({ queryKey: ['cart'] });
      const previousCart = queryClient.getQueryData<CartResponse>(['cart']);

      if (previousCart) {
        queryClient.setQueryData<CartResponse>(['cart'], {
          ...previousCart,
          items: previousCart.items.map(item =>
            item.id === itemId
              ? {
                  ...item,
                  quantity,
                  pricing: {
                    ...item.pricing,
                    lineTotal: item.pricing.unitPrice * quantity,
                  }
                }
              : item
          ),
          // We won't try to accurately predict subtotal/discount here as the backend is the source of truth, but UI will at least show the quantity change.
        });
      }
      return { previousCart };
    },
    onError: handleOptimisticUpdateError,
    onSettled: handleSettled,
  });

  const removeItemMutation = useMutation({
    mutationFn: async ({ itemId, expectedVersion }: { itemId: string; expectedVersion?: number }) => {
      const res = await cartService.removeItem(itemId, expectedVersion);
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onMutate: async ({ itemId }) => {
      await queryClient.cancelQueries({ queryKey: ['cart'] });
      const previousCart = queryClient.getQueryData<CartResponse>(['cart']);

      if (previousCart) {
        queryClient.setQueryData<CartResponse>(['cart'], {
          ...previousCart,
          items: previousCart.items.filter(item => item.id !== itemId),
        });
      }
      return { previousCart };
    },
    onError: handleOptimisticUpdateError,
    onSettled: handleSettled,
  });
  
  const applyCouponMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await cartService.applyCoupon(code);
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onSettled: handleSettled,
  });
  
  const removeCouponMutation = useMutation({
    mutationFn: async () => {
      const res = await cartService.removeCoupon();
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onSettled: handleSettled,
  });

  const checkoutMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await cartService.checkout(payload);
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onSettled: handleSettled,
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
