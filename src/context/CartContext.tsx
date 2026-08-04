/**
 * CartContext — global cart state for the Mubryx app.
 *
 * Design decisions:
 * - React Context + useReducer: predictable, no external dependency
 * - CartItem extends ServiceItem with serviceDetailId for breadcrumb/back nav
 * - VISIT_FEE is a constant — swap to dynamic when billing goes live
 * - Future-ready: coupon, discount, tax, address fields are stubbed in CartState
 */

import type { ServiceItem } from '@/constants/serviceDetail';
import React, {
    createContext,
    memo,
    useCallback,
    useContext,
    useMemo,
    useReducer,
} from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CartItem extends ServiceItem {
  /** ID of the parent service group (e.g. 'ac', 'microwave') */
  serviceDetailId: string;
}

interface CartState {
  items: CartItem[];
  // Future fields (stub):
  // couponCode: string | null;
  // discount: number;
  // scheduledSlot: string | null;
  // addressId: string | null;
}

type CartAction =
  | { type: 'ADD_ITEM'; item: CartItem }
  | { type: 'REMOVE_ITEM'; itemId: string }
  | { type: 'CLEAR_CART' };

// ─── Constants ────────────────────────────────────────────────────────────────

/** Visit fee in rupees. Set to 0 = "Free". Change here when billing starts. */
export const VISIT_FEE = 0;

// ─── Reducer ─────────────────────────────────────────────────────────────────

const INITIAL_STATE: CartState = { items: [] };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      // Idempotent: adding an existing item is a no-op
      if (state.items.some((i) => i.id === action.item.id)) return state;
      return { ...state, items: [...state.items, action.item] };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((i) => i.id !== action.itemId) };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
}

// ─── Context value type ───────────────────────────────────────────────────────

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  visitFee: number;
  total: number;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  isInCart: (itemId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export const CartProvider = memo(function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_STATE);

  const addItem = useCallback((item: CartItem) => {
    dispatch({ type: 'ADD_ITEM', item });
  }, []);

  const removeItem = useCallback((itemId: string) => {
    dispatch({ type: 'REMOVE_ITEM', itemId });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const isInCart = useCallback(
    (itemId: string) => state.items.some((i) => i.id === itemId),
    [state.items]
  );

  const subtotal = useMemo(
    () => state.items.reduce((sum, item) => sum + item.price, 0),
    [state.items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      itemCount: state.items.length,
      subtotal,
      visitFee: VISIT_FEE,
      total: subtotal + VISIT_FEE,
      addItem,
      removeItem,
      clearCart,
      isInCart,
    }),
    [state.items, subtotal, addItem, removeItem, clearCart, isInCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
});

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a <CartProvider>');
  }
  return ctx;
}
