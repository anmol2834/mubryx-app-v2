import { useQuery } from '@tanstack/react-query';
import { ServiceModel } from '@/types/service';

// NOTE: /api/v1/services is not yet implemented in the backend.
// This query is intentionally disabled to prevent 404 spam.
// Re-enable when the ServicesModule is added to the backend.
export interface UseServicesOptions {
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
  isPopular?: boolean;
}

export function useServicesQuery(optionsOrCategoryId?: UseServicesOptions | string, searchArg?: string) {
  const options: UseServicesOptions = typeof optionsOrCategoryId === 'string'
    ? { categoryId: optionsOrCategoryId, search: searchArg }
    : optionsOrCategoryId || {};

  return useQuery<ServiceModel[], Error>({
    queryKey: ['services', options],
    queryFn: async () => { throw new Error('Services API not yet implemented'); },
    enabled: false, // 🚫 Disabled: backend has no /services route yet
    staleTime: Infinity,
  });
}
