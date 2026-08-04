import { apiFetch, ApiResponse } from './apiClient';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    services: number;
  };
}

export const categoryService = {
  /**
   * Fetch all service categories from backend
   */
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return apiFetch<Category[]>('categories', {
      method: 'GET',
    });
  },
};
