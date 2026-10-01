import { useQuery } from '@tanstack/react-query';
import { catalogService, CatalogResponse } from '@/services/catalogService';
import { FALLBACK_CATEGORIES } from '@/constants/fallbackCatalog';
import { Storage } from '@/services/storage';

export const CATALOG_QUERY_KEY = ['catalog'] as const;

const DEFAULT_CATALOG_PLACEHOLDER: CatalogResponse = {
  categories: FALLBACK_CATEGORIES,
  services: [],
};

// Memory cache for instantaneous sync hydration
let memoryCachedCatalog: CatalogResponse = DEFAULT_CATALOG_PLACEHOLDER;

// Asynchronously load any persisted disk catalog on module load
Storage.getItem('mubryx_cached_catalog').then((stored) => {
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed?.categories?.length) {
        memoryCachedCatalog = parsed;
      }
    } catch {
      // Ignore
    }
  }
}).catch(() => {});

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
      memoryCachedCatalog = res.data;
      Storage.setItem('mubryx_cached_catalog', JSON.stringify(res.data)).catch(() => {});

      return res.data;
    },
    // Instant 0ms synchronous data reflection on mount
    placeholderData: () => memoryCachedCatalog,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours fresh time
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days memory retention
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
