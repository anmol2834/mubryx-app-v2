import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppState } from 'react-native';
import { cartService } from '@/services/cartService';
import { useAuth } from '@/context/AuthContext';
import {
  CartResponse,
  CartItem,
  AddCartItemPayload,
  CheckoutPayload,
  CheckoutResponse,
} from '@/types/cart';

interface CartContextValue {
  cart: CartResponse | null;
  itemCount: number;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  refreshCart: () => Promise<void>;
  addItem: (payload: AddCartItemPayload) => Promise<{ success: boolean; statusCode?: number }>;
  updateQuantity: (itemId: string, quantity: number) => Promise<{ success: boolean; statusCode?: number }>;
  removeItem: (itemId: string) => Promise<{ success: boolean; statusCode?: number }>;
  applyCoupon: (code: string) => Promise<{ success: boolean; statusCode?: number }>;
  removeCoupon: () => Promise<{ success: boolean; statusCode?: number }>;
  checkout: (payload: CheckoutPayload) => Promise<CheckoutResponse | null>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const CART_REFRESH_WINDOW_MS = 30000; // 30-second freshness window

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const lastFetchedAtRef = React.useRef<number>(0);

  const itemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const processServerCartResponse = useCallback((freshCart: CartResponse, sourceTag: string) => {
    setCart((prevCart) => {
      const isSameCart = prevCart && prevCart.cartId === freshCart.cartId;
      if (isSameCart && freshCart.version < prevCart.version) {
        console.warn(`[CartContext:${sourceTag}] Out-of-order response ignored (incoming v${freshCart.version} < current v${prevCart.version})`);
        return prevCart;
      }

      return freshCart;
    });
    lastFetchedAtRef.current = Date.now();
  }, []);

  const refreshCart = useCallback(async () => {
    try {

      setIsLoading(true);
      setError(null);
      const res = await cartService.getCart();

      if (res.ok && res.data) {
        processServerCartResponse(res.data, 'refreshCart');
      } else {
        console.warn('[CartContext] refreshCart() failed or returned non-ok, preserving existing cart snapshot:', res.error);
        setError(res.error || 'Failed to refresh cart');
      }
    } catch (err: any) {
      console.error('[CartContext] refreshCart() error:', err);
      setError(err?.message || 'Network error fetching cart');
    } finally {
      setIsLoading(false);
    }
  }, [processServerCartResponse]);

  const isMutatingRef = React.useRef<boolean>(false);
  isMutatingRef.current = isMutating;

  useEffect(() => {
    if (isAuthLoading) {

      return;
    }

    if (!user) {

      setCart(null);
      setIsLoading(false);
      return;
    }

    refreshCart();

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        if (isMutatingRef.current) {

          return;
        }
        const timeSinceLastFetch = Date.now() - lastFetchedAtRef.current;
        if (timeSinceLastFetch < CART_REFRESH_WINDOW_MS) {

          return;
        }

        refreshCart();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isAuthLoading, user, refreshCart]);

  const handleMutationResult = async (actionName: string, res: any): Promise<{ success: boolean; statusCode?: number }> => {

    if (res.ok && res.data) {
      processServerCartResponse(res.data, actionName);
      setError(null);
      return { success: true, statusCode: res.statusCode };
    } else if (res.statusCode === 409) {
      console.warn(`[CartContext] ${actionName} got 409 conflict, refreshing cart...`);
      setError('Cart was updated in another session. Refreshed latest state.');
      await refreshCart();
      return { success: false, statusCode: 409 };
    } else {
      console.error(`[CartContext] ${actionName} failed:`, res.error || res);
      setError(res.error || `${actionName} failed`);
      return { success: false, statusCode: res.statusCode };
    }
  };

  const addItem = async (payload: AddCartItemPayload): Promise<{ success: boolean; statusCode?: number }> => {
    try {

      setIsMutating(true);
      const res = await cartService.addItem(payload);

      return await handleMutationResult('addItem', res);
    } catch (err: any) {
      console.error('[CartContext] addItem() exception:', err);
      setError(err?.message || 'Error adding item to cart');
      return { success: false };
    } finally {
      setIsMutating(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number): Promise<{ success: boolean; statusCode?: number }> => {
    try {

      setIsMutating(true);
      const res = await cartService.updateQuantity(itemId, {
        quantity,
        expectedVersion: cart?.version,
      });
      return await handleMutationResult('updateQuantity', res);
    } catch (err: any) {
      console.error('[CartContext] updateQuantity() exception:', err);
      setError(err?.message || 'Error updating quantity');
      return { success: false };
    } finally {
      setIsMutating(false);
    }
  };

  const removeItem = async (itemId: string): Promise<{ success: boolean; statusCode?: number }> => {
    try {

      setIsMutating(true);
      const res = await cartService.removeItem(itemId, cart?.version);
      return await handleMutationResult('removeItem', res);
    } catch (err: any) {
      console.error('[CartContext] removeItem() exception:', err);
      setError(err?.message || 'Error removing item');
      return { success: false };
    } finally {
      setIsMutating(false);
    }
  };

  const applyCoupon = async (code: string): Promise<{ success: boolean; statusCode?: number }> => {
    try {

      setIsMutating(true);
      const res = await cartService.applyCoupon(code);
      return await handleMutationResult('applyCoupon', res);
    } catch (err: any) {
      console.error('[CartContext] applyCoupon() exception:', err);
      setError(err?.message || 'Error applying coupon');
      return { success: false };
    } finally {
      setIsMutating(false);
    }
  };

  const removeCoupon = async (): Promise<{ success: boolean; statusCode?: number }> => {
    try {

      setIsMutating(true);
      const res = await cartService.removeCoupon();
      return await handleMutationResult('removeCoupon', res);
    } catch (err: any) {
      console.error('[CartContext] removeCoupon() exception:', err);
      setError(err?.message || 'Error removing coupon');
      return { success: false };
    } finally {
      setIsMutating(false);
    }
  };

  const checkout = async (payload: CheckoutPayload): Promise<CheckoutResponse | null> => {
    try {

      setIsMutating(true);
      const res = await cartService.checkout({
        ...payload,
        expectedCartVersion: cart?.version,
      });
      if (res.ok && res.data) {

        setCart(null);
        await refreshCart();
        return res.data;
      } else {
        console.error('[CartContext] checkout() failed:', res.error || res);
        setError(res.error || 'Checkout failed');
        return null;
      }
    } catch (err: any) {
      console.error('[CartContext] checkout() exception:', err);
      setError(err?.message || 'Error during checkout');
      return null;
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        isLoading,
        isMutating,
        error,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        applyCoupon,
        removeCoupon,
        checkout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
