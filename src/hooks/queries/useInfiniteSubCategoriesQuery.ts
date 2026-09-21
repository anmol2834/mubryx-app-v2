import { useInfiniteQuery } from '@tanstack/react-query';
import { catalogService, PaginatedResponse } from '@/services/catalogService';
import { SubCategoryApiDto } from '@/types/category';

export function useInfiniteSubCategoriesQuery(categorySlug: string, limit = 6) {
  return useInfiniteQuery<PaginatedResponse<SubCategoryApiDto>, Error>({
    queryKey: ['subcategories', 'infinite', categorySlug, limit],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await catalogService.getPaginatedSubCategories({
        categorySlug,
        page: pageParam as number,
        limit,
      });
      if (!res.ok || !res.data) {
        throw new Error(res.error || 'Failed to load subcategories batch');
      }
      if (Array.isArray(res.data)) {
        return {
          data: res.data,
          meta: {
            page: pageParam as number,
            limit,
            total: res.data.length,
            totalPages: 1,
            hasNextPage: res.data.length === limit,
          },
        };
      }
      return res.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const meta = lastPage?.meta;
      if (meta?.hasNextPage) {
        return (meta.page || allPages.length) + 1;
      }
      const items = Array.isArray(lastPage?.data) ? lastPage.data : [];
      if (items.length === limit && (!meta || meta.hasNextPage !== false)) {
        return allPages.length + 1;
      }
      return undefined;
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    enabled: Boolean(categorySlug),
  });
}
