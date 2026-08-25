import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { serviceService } from '@/services/serviceService';
import { ServiceApiDto } from '@/types/service';

export interface UseServicesOptions {
  categoryId?: string;
  search?: string;
  isPopular?: boolean;
  limit?: number;
}

export function useServicesQuery(optionsOrCategoryId?: UseServicesOptions | string, searchArg?: string) {
  const options: UseServicesOptions =
    typeof optionsOrCategoryId === 'string'
      ? { categoryId: optionsOrCategoryId, search: searchArg }
      : optionsOrCategoryId || {};

  const { categoryId, search, isPopular, limit = 5 } = options;

  const queryKey = useMemo(() => ['services', { categoryId: categoryId || 'all', search: search || '', isPopular: Boolean(isPopular), limit }], [categoryId, search, isPopular, limit]);

  const infiniteQuery = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam = 1 }) => {
      const res = await serviceService.getServices({
        categoryId,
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
    staleTime: 10 * 60 * 1000, // 10 minutes fresh — 0ms instant display on re-click
    gcTime: 24 * 60 * 60 * 1000, // 24 hours persistent cache retention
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
