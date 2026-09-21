import { apiFetch, ApiResponse } from './apiClient';
import { CategoryApiDto, SubCategoryApiDto } from '@/types/category';
import { ServiceApiDto } from '@/types/service';

export interface CatalogResponse {
  categories: CategoryApiDto[];
  services: ServiceApiDto[];
}

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginatedMeta;
}

export const catalogService = {
  /**
   * Fetch ultra-fast read-optimized Home Catalog payload
   */
  async getHomeCatalog(): Promise<ApiResponse<CatalogResponse>> {
    return apiFetch<CatalogResponse>('catalog/home', {
      method: 'GET',
    });
  },

  /**
   * Fetch complete unified catalog (categories + active services) in one optimized request
   */
  async getCatalog(): Promise<ApiResponse<CatalogResponse>> {
    return apiFetch<CatalogResponse>('catalog', {
      method: 'GET',
    });
  },

  /**
   * Fetch subcategories with pagination support
   */
  async getPaginatedSubCategories(params: {
    categorySlug?: string;
    categoryId?: string;
    vertical?: string;
    search?: string;
    page?: number;
    limit?: number;
    signal?: AbortSignal;
  }): Promise<ApiResponse<PaginatedResponse<SubCategoryApiDto>>> {
    const queryParts: string[] = [];
    if (params.categorySlug) queryParts.push(`categorySlug=${encodeURIComponent(params.categorySlug)}`);
    if (params.categoryId) queryParts.push(`categoryId=${encodeURIComponent(params.categoryId)}`);
    if (params.vertical) queryParts.push(`vertical=${encodeURIComponent(params.vertical)}`);
    if (params.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params.page) queryParts.push(`page=${params.page}`);
    if (params.limit) queryParts.push(`limit=${params.limit}`);
    const query = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

    const res = await apiFetch<any>(`subcategories${query}`, { method: 'GET', signal: params.signal });

    if (res.ok && res.data) {
      if (Array.isArray(res.data)) {
        return {
          ...res,
          data: {
            data: res.data,
            meta: {
              total: res.data.length,
              page: params.page || 1,
              limit: params.limit || res.data.length,
              totalPages: 1,
              hasNextPage: false,
            },
          },
        };
      }
      if (typeof res.data === 'object' && Array.isArray(res.data.data)) {
        return res as ApiResponse<PaginatedResponse<SubCategoryApiDto>>;
      }
    }

    return res as ApiResponse<PaginatedResponse<SubCategoryApiDto>>;
  },

  /**
   * Fetch subcategories list by category slug or ID
   */
  async getSubCategories(categorySlugOrId?: string, signal?: AbortSignal): Promise<ApiResponse<SubCategoryApiDto[]>> {
    const query = categorySlugOrId ? `?categorySlug=${encodeURIComponent(categorySlugOrId)}` : '';
    const res = await apiFetch<any>(`subcategories${query}`, { method: 'GET', signal });

    if (res.ok && res.data) {
      if (Array.isArray(res.data)) {
        return res as ApiResponse<SubCategoryApiDto[]>;
      }
      if (typeof res.data === 'object' && Array.isArray(res.data.data)) {
        return {
          ...res,
          data: res.data.data,
        };
      }
    }
    return res as ApiResponse<SubCategoryApiDto[]>;
  },

  /**
   * Fetch single subcategory by ID or slug
   */
  async getSubCategoryBySlug(slug: string, signal?: AbortSignal): Promise<ApiResponse<SubCategoryApiDto>> {
    return apiFetch<SubCategoryApiDto>(`subcategories/${encodeURIComponent(slug)}`, {
      method: 'GET',
      signal,
    });
  },
};
