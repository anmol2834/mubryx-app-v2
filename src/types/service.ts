import { CategoryApiDto, CategoryModel } from './category';
import { ServiceReviewApiDto, ServiceReviewModel } from './review';

export interface ServiceApiDto {
  id: string;
  categoryId: string;
  subCategoryId?: string | null;
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewCount: number;
  hasReviews?: boolean;
  duration: string;
  image: string;
  features?: string[];
  isPopular?: boolean;
  tag?: string;
  tagColor?: string;
  tagBg?: string;
  iconColor?: string;
  iconBg?: string;
  svgType?: string;
  category?: CategoryApiDto;
  subCategory?: {
    id: string;
    name: string;
    slug: string;
    image?: string;
  } | null;
  reviews?: ServiceReviewApiDto[];
}

export interface ServiceModel {
  id: string;
  categoryId: string;
  subCategoryId?: string | null;
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewCount: number;
  hasReviews?: boolean;
  duration: string;
  image: string;
  features: string[];
  isPopular: boolean;
  tag: string;
  tagColor: string;
  tagBg: string;
  iconColor: string;
  iconBg: string;
  svgType: string;
  category?: CategoryModel;
  subCategory?: {
    id: string;
    name: string;
    slug: string;
    image?: string;
  } | null;
  reviews?: ServiceReviewModel[];
}
