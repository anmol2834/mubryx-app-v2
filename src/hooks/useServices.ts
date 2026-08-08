import { useState, useEffect, useCallback, useRef } from 'react';
import { ServiceModel } from '@/types/service';
import { serviceService } from '@/services/serviceService';
import { mapServiceList } from '@/mappers/serviceMapper';
import { ApiError } from '@/utils/errors';
export interface UseServicesOptions {
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
  isPopular?: boolean;
}
export function useServices(optionsOrCategoryId?: UseServicesOptions | string, searchArg?: string) {
  const options: UseServicesOptions = typeof optionsOrCategoryId === 'string'
    ? { categoryId: optionsOrCategoryId, search: searchArg }
    : optionsOrCategoryId || {};
  const { categoryId, search, page, limit } = options;
  const [services, setServices] = useState<ServiceModel[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fetchServices = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsLoading(true);
    setError(null);
    setApiError(null);
    const requestParams = {
      categoryId,
      search,
      page,
      limit,
      isPopular: options.isPopular,
    };
    const res = await serviceService.getServices({
      ...requestParams,
      signal: controller.signal,
    });
    if (controller.signal.aborted) return;
    if (res.ok && res.data) {
      const mapped = mapServiceList(res.data);
      setServices(mapped);
    } else if (res.error !== 'Request aborted') {
      setError(res.error || 'Failed to load services');
      setApiError(res.apiError || null);
    }
    setIsLoading(false);
  }, [categoryId, search, page, limit]);
  useEffect(() => {
    fetchServices();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchServices]);
  return {
    services,
    isLoading,
    error,
    apiError,
    refetch: fetchServices,
  };
}
