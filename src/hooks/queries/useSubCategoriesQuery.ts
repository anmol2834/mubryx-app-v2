import { useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogService, CatalogResponse } from '@/services/catalogService';
import { SubCategoryApiDto } from '@/types/category';
import { CATALOG_QUERY_KEY } from './useCatalogQuery';

export function useSubCategoriesQuery(categorySlugOrId?: string) {
  const queryClient = useQueryClient();

  return useQuery<SubCategoryApiDto[], Error>({
    queryKey: ['subcategories', categorySlugOrId || 'all'],
    queryFn: async () => {
      const res = await catalogService.getSubCategories(categorySlugOrId);
      if (!res.ok || !res.data) {
        throw new Error(res.error || 'Failed to load subcategories');
      }
      return res.data;
    },
    // Instant 0ms synchronous hydration from cached catalog
    placeholderData: () => {
      if (!categorySlugOrId) return undefined;
      const cachedCatalog = queryClient.getQueryData<CatalogResponse>(CATALOG_QUERY_KEY);
      if (!cachedCatalog?.categories) return undefined;
      const matchedCategory = cachedCatalog.categories.find(
        (c) => c.slug === categorySlugOrId || c.id === categorySlugOrId
      );
      if (matchedCategory?.subCategories && matchedCategory.subCategories.length > 0) {
        return matchedCategory.subCategories;
      }
      return undefined;
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: Boolean(categorySlugOrId),
  });
}

