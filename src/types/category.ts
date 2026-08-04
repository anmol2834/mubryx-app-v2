export interface CategoryApiDto {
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

export interface CategoryModel {
  id: string;
  name: string;
  slug: string;
  icon: string;
  image: string;
  description: string;
  serviceCount: number;
}
