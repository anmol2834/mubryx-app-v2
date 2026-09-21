export type CategoryPlacement = 'QUICK_SERVICE' | 'APPLIANCE' | 'CLEANING' | 'NONE';

export interface SubCategoryApiDto {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  iconBg?: string;
  iconColor?: string;
  bgColor?: string;
  displayOrder?: number;
  isActive: boolean;
  vertical?: string;
  pricingSource?: string;
  notes?: string;
  metadata?: any;
  parentId?: string | null;
  category?: {
    id: string;
    name: string;
    slug: string;
    placement?: CategoryPlacement;
  };
}

export interface SubCategoryModel {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  icon?: string;
  iconBg: string;
  iconColor: string;
  bgColor: string;
  displayOrder: number;
  isActive: boolean;
  vertical?: string;
  categoryName?: string;
  categorySlug?: string;
}

export interface CategoryApiDto {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
  iconBg?: string;
  iconColor?: string;
  bgColor?: string;
  displayOrder?: number;
  placement?: CategoryPlacement;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  subCategories?: SubCategoryApiDto[];
  _count?: {
    services: number;
  };
}

export interface CategoryModel {
  id: string;
  name: string;
  slug: string;
  icon: string;
  image: string;
  iconBg: string;
  iconColor: string;
  bgColor: string;
  displayOrder: number;
  placement: CategoryPlacement;
  description: string;
  serviceCount: number;
  subCategories?: SubCategoryModel[];
}
