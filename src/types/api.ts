export interface Product {
  id: number;
  productName: string;
  image: string;
  color: string;
  price: number;
  hasDiscount: boolean;
  discountPrice: number;
  quantity: number;
  productInMyCart: boolean;
  categoryId: number;
  categoryName: string;
  productInfoFromCart: { id: number; quantity: number } | null;
  brandName?: string;
  displayBrandName?: string;
  description?: string;
  weight?: string;
  size?: string;
  code?: string;
  brandId?: number;
  subCategoryId?: number;
  rating?: number;
  features?: string[];
  condition?: string;
  images?: string | { id: number; images: string }[];
}

export interface ProductDetail {
  id: number;
  productName: string;
  description: string;
  quantity: number;
  weight: string;
  size: string;
  code: string;
  price: number;
  hasDiscount: boolean;
  discountPrice: number;
  subCategoryId: number;
  brand: string;
  color: string;
  productInMyCart: boolean;
  images: { id: number; images: string }[];
  users: {
    userId: string;
    userName: string;
    fullName: string;
    imageName: string;
  }[];
  productInfoFromCart: { id: number; quantity: number };
}

export interface ProductsResponse {
  pageNumber: number;
  pageSize: number;
  totalPage: number;
  totalRecord: number;
  data: {
    products: Product[];
    colors: Color[];
    brands: Brand[];
    minMaxPrice: { minPrice: number; maxPrice: number };
  };
  errors: string[];
  statusCode: number;
}

export interface Brand {
  id: number;
  brandName: string;
}

export interface BrandsResponse {
  pageNumber: number;
  pageSize: number;
  totalPage: number;
  totalRecord: number;
  data: Brand[];
  errors: string[];
  statusCode: number;
}

export interface Color {
  id: number;
  colorName: string;
}

export interface Category {
  id: number;
  categoryName: string;
  categoryImage: string | null;
  subCategories: SubCategory[];
}

export interface SubCategory {
  id: number;
  subCategoryName: string;
  categoryId?: number;
}

export interface CategoriesResponse {
  data: Category[];
  errors: string[];
  statusCode: number;
}

export interface UserProfile {
  userName: string;
  userId: string;
  image: string;
  userRoles: { id: string; name: string }[];
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dob: string;
}

export interface CartItemApiResponse {
  productsInCart: {
    id: number;
    productName: string;
    image: string;
    quantity: number;
    price: number;
    hasDiscount: boolean;
    discountPrice: number;
    color: string;
    brand: string;
    size: string;
    weight: string;
  }[];
  totalProducts: number;
  totalPrice: number;
  totalDiscountPrice: number;
}
