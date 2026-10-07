import { useMemo } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { serviceService, PaginatedServiceResponse } from '@/services/serviceService';
import { ServiceApiDto } from '@/types/service';
import { CatalogResponse } from '@/services/catalogService';
import { CATALOG_QUERY_KEY } from './useCatalogQuery';

export interface UseServicesOptions {
  categoryId?: string;
  categorySlug?: string;
  subCategoryId?: string;
  subCategorySlug?: string;
  search?: string;
  isPopular?: boolean;
  limit?: number;
}

export function useServicesQuery(optionsOrCategoryId?: UseServicesOptions | string, searchArg?: string) {
  const queryClient = useQueryClient();
  const options: UseServicesOptions =
    typeof optionsOrCategoryId === 'string'
      ? { categoryId: optionsOrCategoryId, search: searchArg }
      : optionsOrCategoryId || {};

  const { categoryId, categorySlug, subCategoryId, subCategorySlug, search, isPopular, limit = 50 } = options;

  const queryKey = useMemo(
    () => [
      'services',
      {
        categoryId: categoryId || 'all',
        categorySlug: categorySlug || '',
        subCategoryId: subCategoryId || '',
        subCategorySlug: subCategorySlug || '',
        search: search || '',
        isPopular: Boolean(isPopular),
        limit,
      },
    ],
    [categoryId, categorySlug, subCategoryId, subCategorySlug, search, isPopular, limit]
  );

  const infiniteQuery = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam = 1 }) => {
      const res = await serviceService.getServices({
        categoryId,
        categorySlug,
        subCategoryId,
        subCategorySlug,
        search,
        isPopular,
        page: pageParam as number,
        limit,
      });

      if (!res.ok || !res.data) {
        throw new Error(res.error || 'Failed to load services.');
      }
      return res.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage?.meta?.hasNextPage) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
    placeholderData: () => {
      const cachedCatalog = queryClient.getQueryData<CatalogResponse>(CATALOG_QUERY_KEY);
      if (!cachedCatalog?.services?.length) return undefined;
      const matched = cachedCatalog.services.filter((s: any) => {
        if (subCategoryId && s.subCategoryId === subCategoryId) return true;
        if (subCategorySlug && s.subCategory?.slug?.toLowerCase() === subCategorySlug.toLowerCase()) return true;
        if (categoryId && (s.categoryId === categoryId || s.Category?.id === categoryId || s.Category?.slug === categoryId)) return true;
        if (categorySlug && (s.Category?.slug === categorySlug || s.categoryId === categorySlug)) return true;
        return false;
      });
      if (matched.length > 0) {
        return {
          pages: [
            {
              data: matched,
              meta: {
                total: matched.length,
                page: 1,
                limit: matched.length,
                totalPages: 1,
                hasNextPage: false,
              },
            },
          ],
          pageParams: [1],
        };
      }
      return undefined;
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours fresh cache validity
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days retention
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const apiServices = useMemo(() => {
    if (!infiniteQuery.data?.pages) return [] as ServiceApiDto[];
    return infiniteQuery.data.pages.flatMap((page) => page.data || []) as ServiceApiDto[];
  }, [infiniteQuery.data?.pages]);

  return {
    ...infiniteQuery,
    data: apiServices,
    fetchNextPage: infiniteQuery.fetchNextPage,
    hasNextPage: Boolean(infiniteQuery.hasNextPage),
    isFetchingNextPage: Boolean(infiniteQuery.isFetchingNextPage),
    isLoading: infiniteQuery.isLoading && apiServices.length === 0,
    isRefetching: infiniteQuery.isRefetching,
    refetch: infiniteQuery.refetch,
  };
}
