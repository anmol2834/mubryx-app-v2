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
  addItem: (payload: AddCartItemPayload) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
  removeItem: (itemId: string) => Promise<boolean>;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => Promise<boolean>;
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
      console.log(`[CartContext:${sourceTag}] Replacing cart state with server snapshot (v${freshCart.version}):`, freshCart);
      return freshCart;
    });
    lastFetchedAtRef.current = Date.now();
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      console.log('[CartContext] refreshCart() -> Calling GET /cart');
      setIsLoading(true);
      setError(null);
      const res = await cartService.getCart();
      console.log('[CartContext] refreshCart() response:', res);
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
      console.log('[CartContext] Auth session is still restoring from Storage -> Waiting...');
      return;
    }

    if (!user) {
      console.log('[CartContext] No authenticated user session -> Clearing cart state and skipping fetch');
      setCart(null);
      setIsLoading(false);
      return;
    }

    refreshCart();

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        if (isMutatingRef.current) {
          console.log('[CartContext] In-flight mutation active on resume -> Skipping foreground GET /cart to prevent race condition');
          return;
        }
        const timeSinceLastFetch = Date.now() - lastFetchedAtRef.current;
        if (timeSinceLastFetch < CART_REFRESH_WINDOW_MS) {
          console.log(`[CartContext] Foreground resume within freshness window (${Math.round(timeSinceLastFetch / 1000)}s < 30s) -> Skipping GET /cart`);
          return;
        }
        console.log('[CartContext] Foreground resume outside freshness window -> Refreshing cart...');
        refreshCart();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isAuthLoading, user, refreshCart]);

  const handleMutationResult = async (actionName: string, res: any): Promise<boolean> => {
    console.log(`[CartContext] ${actionName} response:`, res);
    if (res.ok && res.data) {
      processServerCartResponse(res.data, actionName);
      setError(null);
      return true;
    } else if (res.statusCode === 409) {
      console.warn(`[CartContext] ${actionName} got 409 conflict, refreshing cart...`);
      setError('Cart was updated in another session. Refreshed latest state.');
      await refreshCart();
      return false;
    } else {
      console.error(`[CartContext] ${actionName} failed:`, res.error || res);
      setError(res.error || `${actionName} failed`);
      return false;
    }
  };

  const addItem = async (payload: AddCartItemPayload): Promise<boolean> => {
    try {
      console.log('[CartContext] addItem() called with payload:', JSON.stringify(payload, null, 2));
      setIsMutating(true);
      const res = await cartService.addItem(payload);
      console.log('[CartContext] addItem() response:', JSON.stringify(res, null, 2));
      return await handleMutationResult('addItem', res);
    } catch (err: any) {
      console.error('[CartContext] addItem() exception:', err);
      setError(err?.message || 'Error adding item to cart');
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number): Promise<boolean> => {
    try {
      console.log(`[CartContext] updateQuantity() called for itemId ${itemId}, qty: ${quantity}`);
      setIsMutating(true);
      const res = await cartService.updateQuantity(itemId, {
        quantity,
        expectedVersion: cart?.version,
      });
      return await handleMutationResult('updateQuantity', res);
    } catch (err: any) {
      console.error('[CartContext] updateQuantity() exception:', err);
      setError(err?.message || 'Error updating quantity');
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const removeItem = async (itemId: string): Promise<boolean> => {
    try {
      console.log(`[CartContext] removeItem() called for itemId ${itemId}`);
      setIsMutating(true);
      const res = await cartService.removeItem(itemId, cart?.version);
      return await handleMutationResult('removeItem', res);
    } catch (err: any) {
      console.error('[CartContext] removeItem() exception:', err);
      setError(err?.message || 'Error removing item');
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const applyCoupon = async (code: string): Promise<boolean> => {
    try {
      console.log(`[CartContext] applyCoupon() called with code: ${code}`);
      setIsMutating(true);
      const res = await cartService.applyCoupon(code);
      return await handleMutationResult('applyCoupon', res);
    } catch (err: any) {
      console.error('[CartContext] applyCoupon() exception:', err);
      setError(err?.message || 'Error applying coupon');
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const removeCoupon = async (): Promise<boolean> => {
    try {
      console.log('[CartContext] removeCoupon() called');
      setIsMutating(true);
      const res = await cartService.removeCoupon();
      return await handleMutationResult('removeCoupon', res);
    } catch (err: any) {
      console.error('[CartContext] removeCoupon() exception:', err);
      setError(err?.message || 'Error removing coupon');
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const checkout = async (payload: CheckoutPayload): Promise<CheckoutResponse | null> => {
    try {
      console.log('[CartContext] checkout() called with payload:', payload);
      setIsMutating(true);
      const res = await cartService.checkout({
        ...payload,
        expectedCartVersion: cart?.version,
      });
      if (res.ok && res.data) {
        console.log('[CartContext] checkout() succeeded, clearing server cart state:', res.data);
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
