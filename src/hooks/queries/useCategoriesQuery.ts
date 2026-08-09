import { useQuery } from '@tanstack/react-query';
import { CategoryModel } from '@/types/category';

// NOTE: /api/v1/categories is not yet implemented in the backend.
// This query is intentionally disabled to prevent 404 spam.
// Re-enable when the CategoriesModule is added to the backend.
export function useCategoriesQuery() {
  return useQuery<CategoryModel[], Error>({
    queryKey: ['categories'],
    queryFn: async () => { throw new Error('Categories API not yet implemented'); },
    enabled: false, // 🚫 Disabled: backend has no /categories route yet
    staleTime: Infinity,
  });
}
