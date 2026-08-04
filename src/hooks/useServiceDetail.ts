import { useState, useEffect, useCallback } from 'react';
import { ServiceItem, serviceService } from '@/services/serviceService';

export function useServiceDetail(serviceId: string | undefined) {
  const [service, setService] = useState<ServiceItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!serviceId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const res = await serviceService.getServiceById(serviceId);
    if (res.ok && res.data) {
      setService(res.data);
    } else {
      setError(res.error || `Service with ID ${serviceId} not found`);
    }
    setIsLoading(false);
  }, [serviceId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return {
    service,
    isLoading,
    error,
    refetch: fetchDetail,
  };
}
