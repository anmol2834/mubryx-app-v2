import { useQuery } from '@tanstack/react-query';
import { catalogService, CatalogResponse } from '@/services/catalogService';

export const CATALOG_QUERY_KEY = ['catalog'] as const;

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
      return res.data;
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours fresh time
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days memory retention
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
