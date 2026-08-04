import { CategoryApiDto, CategoryModel } from '@/types/category';
import { getImageUrl } from '@/utils/image';
import { safeNumber } from '@/utils/number';

export function mapCategory(dto: CategoryApiDto): CategoryModel {
  if (!dto) {
    return {
      id: '',
      name: 'Category',
      slug: '',
      icon: 'grid',
      image: getImageUrl(null),
      description: '',
      serviceCount: 0,
    };
  }

  return {
    id: String(dto.id || ''),
    name: String(dto.name || 'Category'),
    slug: String(dto.slug || ''),
    icon: String(dto.icon || 'grid'),
    image: getImageUrl(dto.image),
    description: String(dto.description || ''),
    serviceCount: safeNumber(dto._count?.services, 0, 'Category.serviceCount'),
  };
}

export function mapCategoryList(dtos: CategoryApiDto[]): CategoryModel[] {
  if (!Array.isArray(dtos)) return [];
  return dtos.filter(Boolean).map(mapCategory);
}
