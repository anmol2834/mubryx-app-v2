import { useState, useEffect, useCallback, useRef } from 'react';
import { ServiceModel } from '@/types/service';
import { serviceService } from '@/services/serviceService';
import { mapService } from '@/mappers/serviceMapper';
import { ApiError } from '@/utils/errors';

export function useServiceDetail(serviceId?: string) {
  const [service, setService] = useState<ServiceModel | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchServiceDetail = useCallback(async () => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(serviceId || '');
    if (!serviceId || !isUuid) {
      setService(null);
      setIsLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    setApiError(null);

    const res = await serviceService.getServiceById(serviceId, controller.signal);

    if (controller.signal.aborted) return;

    if (res.ok && res.data) {
      setService(mapService(res.data));
    } else if (res.error !== 'Request aborted') {
      setError(res.error || 'Failed to load service detail');
      setApiError(res.apiError || null);
    }

    setIsLoading(false);
  }, [serviceId]);

  useEffect(() => {
    fetchServiceDetail();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchServiceDetail]);

  return {
    service,
    isLoading,
    error,
    apiError,
    refetch: fetchServiceDetail,
  };
}
