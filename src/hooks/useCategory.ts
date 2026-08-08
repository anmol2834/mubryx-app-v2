import { useState, useEffect, useCallback, useRef } from 'react';
import { CategoryModel } from '@/types/category';
import { categoryService } from '@/services/categoryService';
import { mapCategory } from '@/mappers/categoryMapper';
import { ApiError } from '@/utils/errors';

export function useCategory(id?: string) {
  const [category, setCategory] = useState<CategoryModel | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchCategory = useCallback(async () => {
    if (!id) {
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

    const res = await categoryService.getCategoryById(id);
    
    if (controller.signal.aborted) return;

    if (res.ok && res.data) {
      setCategory(mapCategory(res.data));
    } else if (res.error !== 'Request aborted') {
      setError(res.error || 'Failed to load category');
      setApiError(res.apiError || null);
    }

    setIsLoading(false);
  }, [id]);

  useEffect(() => {
    fetchCategory();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchCategory]);

  return {
    category,
    isLoading,
    error,
    apiError,
    refetch: fetchCategory,
  };
}
