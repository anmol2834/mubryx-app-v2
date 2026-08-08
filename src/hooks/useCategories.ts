import { useState, useEffect, useCallback, useRef } from 'react';
import { CategoryModel } from '@/types/category';
import { categoryService } from '@/services/categoryService';
import { mapCategoryList } from '@/mappers/categoryMapper';
import { ApiError } from '@/utils/errors';
export function useCategories() {
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fetchCategories = useCallback(async () => {
    // Abort previous inflight request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsLoading(true);
    setError(null);
    setApiError(null);
    const res = await categoryService.getCategories();
    // Ignore updates if request was aborted
    if (controller.signal.aborted) return;
    if (res.ok && res.data) {
      const mapped = mapCategoryList(res.data);
      setCategories(mapped);
    } else if (res.error !== 'Request aborted') {
      console.error(`[useCategories] GET /categories FAILED: ${res.error}`, res.apiError);
      setError(res.error || 'Failed to load categories');
      setApiError(res.apiError || null);
    }
    setIsLoading(false);
  }, []);
  useEffect(() => {
    fetchCategories();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchCategories]);
  return {
    categories,
    isLoading,
    error,
    apiError,
    refetch: fetchCategories,
  };
}
