import { useQuery } from '@tanstack/react-query';
import { CartResponse } from '@/types/cart';

// NOTE: /api/v1/cart is not yet implemented in the backend.
// This query is intentionally disabled to prevent 404 spam.
// Re-enable when the CartModule is added to the backend.
export function useCartQuery() {
  return useQuery<CartResponse, Error>({
    queryKey: ['cart'],
    queryFn: async () => { throw new Error('Cart API not yet implemented'); },
    enabled: false, // 🚫 Disabled: backend has no /cart route yet
    staleTime: Infinity,
  });
}
