import { useState, useEffect, useCallback } from 'react';
import { ServiceItem, serviceService } from '@/services/serviceService';

export function useServices(categoryId?: string, search?: string) {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const res = await serviceService.getServices(categoryId, search);
    if (res.ok && res.data) {
      setServices(res.data);
    } else {
      setError(res.error || 'Failed to load services');
    }
    setIsLoading(false);
  }, [categoryId, search]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return {
    services,
    isLoading,
    error,
    refetch: fetchServices,
  };
}
