import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '@/services/cartService';
import {
  CartResponse,
  AddCartItemPayload,
  CheckoutPayload,
  CheckoutResponse,
} from '@/types/cart';

interface CartContextValue {
  cart: CartResponse | null;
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

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCart = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await cartService.getCart();
      if (res.ok && res.data) {
        setCart(res.data);
      } else {
        setError(res.error || 'Failed to fetch cart');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error fetching cart');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const handleMutationResult = async (res: any): Promise<boolean> => {
    if (res.ok && res.data) {
      // Rule: Immutable Replacement of full server cart snapshot
      setCart(res.data);
      setError(null);
      return true;
    } else if (res.statusCode === 409) {
      // Rule: Graceful 409 Conflict Recovery via auto-refreshing cart snapshot
      setError('Cart was updated in another session. Refreshed latest state.');
      await refreshCart();
      return false;
    } else {
      setError(res.error || 'Operation failed');
      return false;
    }
  };

  const addItem = async (payload: AddCartItemPayload): Promise<boolean> => {
    try {
      setIsMutating(true);
      const res = await cartService.addItem({
        ...payload,
        expectedVersion: cart?.version,
      });
      return await handleMutationResult(res);
    } finally {
      setIsMutating(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number): Promise<boolean> => {
    try {
      setIsMutating(true);
      const res = await cartService.updateQuantity(itemId, {
        quantity,
        expectedVersion: cart?.version,
      });
      return await handleMutationResult(res);
    } finally {
      setIsMutating(false);
    }
  };

  const removeItem = async (itemId: string): Promise<boolean> => {
    try {
      setIsMutating(true);
      const res = await cartService.removeItem(itemId, cart?.version);
      return await handleMutationResult(res);
    } finally {
      setIsMutating(false);
    }
  };

  const applyCoupon = async (code: string): Promise<boolean> => {
    try {
      setIsMutating(true);
      const res = await cartService.applyCoupon(code);
      return await handleMutationResult(res);
    } finally {
      setIsMutating(false);
    }
  };

  const removeCoupon = async (): Promise<boolean> => {
    try {
      setIsMutating(true);
      const res = await cartService.removeCoupon();
      return await handleMutationResult(res);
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
        // Clear cached cart after successful checkout & refresh
        setCart(null);
        await refreshCart();
        return res.data;
      } else {
        setError(res.error || 'Checkout failed');
        return null;
      }
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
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
