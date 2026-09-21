import { catalogService } from './catalogService';
import { SubCategoryApiDto } from '@/types/category';
import { ApiResponse } from './apiClient';

export const subCategoryService = {
  getPaginatedSubCategories: catalogService.getPaginatedSubCategories,
  getSubCategories: catalogService.getSubCategories,
  getSubCategoryBySlug: catalogService.getSubCategoryBySlug,
};
