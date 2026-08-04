import { apiFetch, ApiResponse } from './apiClient';
import { Category } from './categoryService';

export interface ServiceReview {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    avatar?: string;
  };
}

export interface ServiceItem {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewCount: number;
  duration: string;
  image: string;
  features?: string[];
  category?: Category;
  reviews?: ServiceReview[];
}

export const serviceService = {
  /**
   * Fetch services with optional categoryId filter and search query
   */
  async getServices(categoryId?: string, search?: string): Promise<ApiResponse<ServiceItem[]>> {
    const params = new URLSearchParams();
    if (categoryId) {
      params.append('categoryId', categoryId);
    }
    if (search) {
      params.append('search', search);
    }

    const queryString = params.toString();
    const endpoint = queryString ? `services?${queryString}` : 'services';

    return apiFetch<ServiceItem[]>(endpoint, {
      method: 'GET',
    });
  },

  /**
   * Fetch single service details by ID
   */
  async getServiceById(id: string): Promise<ApiResponse<ServiceItem>> {
    return apiFetch<ServiceItem>(`services/${id}`, {
      method: 'GET',
    });
  },
};
