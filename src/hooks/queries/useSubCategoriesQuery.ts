import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/services/catalogService';
import { SubCategoryApiDto } from '@/types/category';

export function useSubCategoriesQuery(categorySlugOrId?: string) {
  return useQuery<SubCategoryApiDto[], Error>({
    queryKey: ['subcategories', categorySlugOrId || 'all'],
    queryFn: async () => {
      const res = await catalogService.getSubCategories(categorySlugOrId);
      if (!res.ok || !res.data) {
        throw new Error(res.error || 'Failed to load subcategories');
      }
      return res.data;
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    enabled: Boolean(categorySlugOrId),
  });
}
