import { useQuery } from '@tanstack/react-query';
import { catalogService, CatalogResponse } from '@/services/catalogService';
import { FALLBACK_CATEGORIES } from '@/constants/fallbackCatalog';
import { Storage } from '@/services/storage';
import { queryClient } from '@/api/queryClient';

export const CATALOG_QUERY_KEY = ['catalog'] as const;

export const DEFAULT_CATALOG_PLACEHOLDER: CatalogResponse = {
  categories: FALLBACK_CATEGORIES,
  services: [],
};

// 1. Immediately seed React Query cache with synchronous fallback catalog (0ms frame 0 guarantee)
if (!queryClient.getQueryData(CATALOG_QUERY_KEY)) {
  queryClient.setQueryData<CatalogResponse>(CATALOG_QUERY_KEY, DEFAULT_CATALOG_PLACEHOLDER);
}

// 2. Hydrate from disk storage and notify React Query immediately upon resolution
Storage.getItem('mubryx_cached_catalog')
  .then((stored) => {
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.categories?.length) {
          queryClient.setQueryData<CatalogResponse>(CATALOG_QUERY_KEY, parsed);
        }
      } catch {
        // Ignore
      }
    }
  })
  .catch(() => {});

export function useCatalogQuery() {
  return useQuery<CatalogResponse, Error>({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: async () => {
      let res = await catalogService.getHomeCatalog();
      if (!res.ok || !res.data) {
        res = await catalogService.getCatalog();
      }
      if (!res.ok || !res.data) {
        throw new Error(res.error || 'Failed to load catalog');
      }

      // Persist to disk in background so cold launches always have latest categories
      Storage.setItem('mubryx_cached_catalog', JSON.stringify(res.data)).catch(() => {});
      return res.data;
    },
    // Instant 0ms synchronous data reflection on mount with zero pending state
    initialData: () => queryClient.getQueryData<CatalogResponse>(CATALOG_QUERY_KEY) ?? DEFAULT_CATALOG_PLACEHOLDER,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours fresh time
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days retention
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

