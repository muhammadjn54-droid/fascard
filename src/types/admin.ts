import type { Brand, Color, Category, SubCategory, UserProfile } from './api';
import type { Product, ProductDetail } from './api';

export interface ApiEnvelope<T> {
  data: T;
  errors: string[];
  statusCode: number;
  pageNumber?: number;
  pageSize?: number;
  totalPage?: number;
  totalRecord?: number;
}

export interface Paginated<T> {
  items: T[];
  totalRecord: number;
  totalPage: number;
  pageNumber: number;
  pageSize: number;
}

export interface ProductsQuery {
  PageNumber?: number;
  PageSize?: number;
  ProductName?: string;
  BrandId?: number;
  ColorId?: number;
  CategoryId?: number;
  SubcategoryId?: number;
  MinPrice?: number;
  MaxPrice?: number;
}

export interface ProductsListResult {
  products: Product[];
  colors: Color[];
  brands: Brand[];
  minMaxPrice: { minPrice: number; maxPrice: number };
}

export interface ProductSavePayload {
  productName: string;
  description: string;
  price: number;
  code: string;
  hasDiscount: boolean;
  discountPrice?: number;
  quantity: number;
  weight?: string;
  size?: string;
  brandId: number;
  colorId: number;
  subCategoryId: number;
}

export interface Role {
  id: string;
  name: string;
}

export type {
  Product,
  ProductDetail,
  Brand,
  Color,
  Category,
  SubCategory,
  UserProfile,
};