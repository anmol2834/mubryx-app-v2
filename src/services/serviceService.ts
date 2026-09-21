import { apiFetch, ApiResponse } from './apiClient';
import { ServiceApiDto } from '@/types/service';

export interface GetServicesParams {
  categoryId?: string;
  categorySlug?: string;
  subCategoryId?: string;
  subCategorySlug?: string;
  search?: string;
  page?: number;
  limit?: number;
  isPopular?: boolean;
  signal?: AbortSignal;
}

export interface PaginatedServiceResponse {
  data: ServiceApiDto[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
  };
}

export const serviceService = {
  /**
   * Fetch services with optional category, subcategory filters, search query, and pagination parameters
   */
  async getServices(params: GetServicesParams = {}): Promise<ApiResponse<PaginatedServiceResponse>> {
    const { categoryId, categorySlug, subCategoryId, subCategorySlug, search, page, limit, isPopular, signal } = params;
    const searchParams = new URLSearchParams();

    if (categoryId) {
      searchParams.append('categoryId', categoryId);
    }
    if (categorySlug) {
      searchParams.append('categorySlug', categorySlug);
    }
    if (subCategoryId) {
      searchParams.append('subCategoryId', subCategoryId);
    }
    if (subCategorySlug) {
      searchParams.append('subCategorySlug', subCategorySlug);
    }
    if (search) {
      searchParams.append('search', search);
    }
    if (page) {
      searchParams.append('page', String(page));
    }
    if (limit) {
      searchParams.append('limit', String(limit));
    }
    if (isPopular) {
      searchParams.append('isPopular', 'true');
    }

    const queryString = searchParams.toString();
    const endpoint = queryString ? `services?${queryString}` : 'services';

    const res = await apiFetch<any>(endpoint, {
      method: 'GET',
      signal,
    });

    if (res.ok && res.data) {
      if (Array.isArray(res.data)) {
        return {
          ...res,
          data: {
            data: res.data,
            meta: {
              total: res.data.length,
              page: 1,
              limit: res.data.length || 5,
              totalPages: 1,
              hasNextPage: false,
            },
          },
        };
      }
      if (typeof res.data === 'object' && Array.isArray((res.data as any).data)) {
        return res as ApiResponse<PaginatedServiceResponse>;
      }
    }

    return res as ApiResponse<PaginatedServiceResponse>;
  },

  /**
   * Fetch single service details by ID
   */
  async getServiceById(id: string, signal?: AbortSignal): Promise<ApiResponse<ServiceApiDto>> {
    return apiFetch<ServiceApiDto>(`services/${id}`, {
      method: 'GET',
      signal,
    });
  },
};
