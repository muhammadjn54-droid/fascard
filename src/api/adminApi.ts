import { axiosRequest } from "../utils/token";
import type {
  Brand,
  Category,
  Color,
  Product,
  ProductDetail,
  SubCategory,
  UserProfile,
} from "../types/admin";
import type {
  ApiEnvelope,
  Paginated,
  ProductSavePayload,
  ProductsListResult,
  ProductsQuery,
  Role,
} from "../types/admin";

const DEFAULT_PAGE_SIZE = 20;

async function paginated<T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<Paginated<T>> {
  const { data } = await axiosRequest.get<ApiEnvelope<T[]>>(url, { params });
  const requestedPageSize = params?.PageSize;
  const effectivePageSize =
    typeof requestedPageSize === "number"
      ? requestedPageSize
      : DEFAULT_PAGE_SIZE;
  return {
    items: data?.data || [],
    totalRecord: data?.totalRecord ?? 0,
    totalPage: data?.totalPage ?? 1,
    pageNumber: data?.pageNumber ?? 1,
    pageSize: data?.pageSize ?? effectivePageSize,
  };
}

export function apiErrorMessage(err: unknown, fallback: string): string {
  const e = err as {
    response?: {
      data?: { errors?: string[]; message?: string; title?: string };
    };
    message?: string;
  };
  const errors = e?.response?.data?.errors;
  if (Array.isArray(errors) && errors.length) return errors[0];
  return (
    e?.response?.data?.message ||
    e?.response?.data?.title ||
    e?.message ||
    fallback
  );
}

function ensureApiSuccess(
  data: { statusCode?: number; errors?: string[] } | undefined,
  fallback: string,
) {
  if ((data?.statusCode ?? 200) >= 400 || (data?.errors?.length ?? 0) > 0) {
    throw new Error(data?.errors?.[0] || fallback);
  }
  return data;
}

export const adminBrandApi = {
  list: (params?: {
    BrandName?: string;
    BrandId?: number;
    PageNumber?: number;
    PageSize?: number;
  }) => paginated<Brand>("/Brand/get-brands", params),

  get: async (id: number): Promise<Brand> => {
    const { data } = await axiosRequest.get<ApiEnvelope<Brand>>(
      "/Brand/get-brand-by-id",
      { params: { id } },
    );
    return data?.data;
  },

  create: async (brandName: string) => {
    const { data } = await axiosRequest.post("/Brand/add-brand", null, {
      params: { BrandName: brandName },
    });
    return ensureApiSuccess(data, "Failed to create brand.");
  },

  update: async (id: number, brandName: string) => {
    const { data } = await axiosRequest.put("/Brand/update-brand", null, {
      params: { Id: id, BrandName: brandName },
    });
    return ensureApiSuccess(data, "Failed to update brand.");
  },

  remove: async (id: number) => {
    const { data } = await axiosRequest.delete("/Brand/delete-brand", {
      params: { id },
    });
    return ensureApiSuccess(data, "Failed to delete brand.");
  },
};

export const adminColorApi = {
  // NOTE: the backend "get-colors" endpoint ignores PageSize/PageNumber and
  // returns the full list, so no pagination is applied here.
  list: async (colorName?: string): Promise<Color[]> => {
    const { data } = await axiosRequest.get<ApiEnvelope<Color[]>>(
      "/Color/get-colors",
      {
        params: colorName ? { ColorName: colorName } : undefined,
      },
    );
    return data?.data || [];
  },

  get: async (id: number): Promise<Color> => {
    const { data } = await axiosRequest.get<ApiEnvelope<Color>>(
      "/Color/get-color-by-id",
      { params: { id } },
    );
    return data?.data;
  },

  create: async (colorName: string) => {
    const { data } = await axiosRequest.post("/Color/add-color", null, {
      params: { ColorName: colorName },
    });
    return ensureApiSuccess(data, "Failed to create color.");
  },

  update: async (id: number, colorName: string) => {
    const { data } = await axiosRequest.put("/Color/update-color", null, {
      params: { Id: id, ColorName: colorName },
    });
    return ensureApiSuccess(data, "Failed to update color.");
  },

  remove: async (id: number) => {
    const { data } = await axiosRequest.delete("/Color/delete-color", {
      params: { id },
    });
    return ensureApiSuccess(data, "Failed to delete color.");
  },
};

export const adminCategoryApi = {
  list: async (): Promise<Category[]> => {
    const { data } = await axiosRequest.get<ApiEnvelope<Category[]>>(
      "/Category/get-categories",
    );
    return data?.data || [];
  },

  get: async (id: number): Promise<Category> => {
    const { data } = await axiosRequest.get<ApiEnvelope<Category>>(
      "/Category/get-category-by-id",
      { params: { id } },
    );
    return data?.data;
  },

  create: async (categoryName: string, file?: File | null) => {
    const formData = new FormData();
    formData.append("CategoryName", categoryName);
    if (file) formData.append("CategoryImage", file as Blob);
    const { data } = await axiosRequest.post(
      "/Category/add-category",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return ensureApiSuccess(data, "Failed to create category.");
  },

  update: async (id: number, categoryName: string, file?: File | null) => {
    const formData = new FormData();
    formData.append("Id", String(id));
    formData.append("CategoryName", categoryName);
    if (file) formData.append("CategoryImage", file as Blob);
    const { data } = await axiosRequest.put(
      "/Category/update-category",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return ensureApiSuccess(data, "Failed to update category.");
  },

  remove: async (id: number) => {
    const { data } = await axiosRequest.delete("/Category/delete-category", {
      params: { id },
    });
    return ensureApiSuccess(data, "Failed to delete category.");
  },
};

export const adminSubCategoryApi = {
  list: async (): Promise<SubCategory[]> => {
    const { data } = await axiosRequest.get<ApiEnvelope<SubCategory[]>>(
      "/SubCategory/get-sub-category",
    );
    return data?.data || [];
  },

  get: async (id: number): Promise<SubCategory> => {
    const { data } = await axiosRequest.get<ApiEnvelope<SubCategory>>(
      "/SubCategory/get-sub-category-by-id",
      { params: { id } },
    );
    return data?.data;
  },

  create: async (categoryId: number, subCategoryName: string) => {
    const { data } = await axiosRequest.post(
      "/SubCategory/add-sub-category",
      null,
      {
        params: { CategoryId: categoryId, SubCategoryName: subCategoryName },
      },
    );
    return ensureApiSuccess(data, "Failed to create sub-category.");
  },

  update: async (id: number, categoryId: number, subCategoryName: string) => {
    const { data } = await axiosRequest.put(
      "/SubCategory/update-sub-category",
      null,
      {
        params: {
          Id: id,
          CategoryId: categoryId,
          SubCategoryName: subCategoryName,
        },
      },
    );
    return ensureApiSuccess(data, "Failed to update sub-category.");
  },

  remove: async (id: number) => {
    const { data } = await axiosRequest.delete(
      "/SubCategory/delete-sub-category",
      { params: { id } },
    );
    return ensureApiSuccess(data, "Failed to delete sub-category.");
  },
};

export const adminProductApi = {
  list: async (
    query: ProductsQuery = {},
  ): Promise<Paginated<Product> & ProductsListResult> => {
    const params: Record<string, unknown> = {
      PageNumber: query.PageNumber ?? 1,
      PageSize: query.PageSize ?? DEFAULT_PAGE_SIZE,
      ...(query.ProductName ? { ProductName: query.ProductName } : {}),
      ...(query.BrandId ? { BrandId: query.BrandId } : {}),
      ...(query.ColorId ? { ColorId: query.ColorId } : {}),
      ...(query.CategoryId ? { CategoryId: query.CategoryId } : {}),
      ...(query.SubcategoryId ? { SubcategoryId: query.SubcategoryId } : {}),
      ...(query.MinPrice != null ? { MinPrice: query.MinPrice } : {}),
      ...(query.MaxPrice != null ? { MaxPrice: query.MaxPrice } : {}),
    };
    const { data } = await axiosRequest.get<ApiEnvelope<ProductsListResult>>(
      "/Product/get-products",
      { params },
    );
    const payload = data?.data || {
      products: [],
      colors: [],
      brands: [],
      minMaxPrice: { minPrice: 0, maxPrice: 100000 },
    };
    return {
      items: payload.products,
      products: payload.products,
      colors: payload.colors,
      brands: payload.brands,
      minMaxPrice: payload.minMaxPrice,
      totalRecord: data?.totalRecord ?? payload.products.length,
      totalPage: data?.totalPage ?? 1,
      pageNumber: data?.pageNumber ?? 1,
      pageSize: data?.pageSize ?? DEFAULT_PAGE_SIZE,
    };
  },

  detail: async (id: number): Promise<ProductDetail> => {
    const { data } = await axiosRequest.get<ApiEnvelope<ProductDetail>>(
      "/Product/get-product-by-id",
      { params: { id } },
    );
    return data?.data;
  },

  create: async (payload: ProductSavePayload, images?: File[]) => {
    const formData = new FormData();
    formData.append("ProductName", payload.productName);
    formData.append("Description", payload.description || "");
    formData.append("Price", String(payload.price || 0));
    formData.append("Code", payload.code || "");
    formData.append("HasDiscount", String(Boolean(payload.hasDiscount)));
    if (payload.discountPrice != null)
      formData.append("DiscountPrice", String(payload.discountPrice));
    formData.append("Quantity", String(payload.quantity || 0));
    if (payload.weight) formData.append("Weight", payload.weight);
    if (payload.size) formData.append("Size", payload.size);
    formData.append("BrandId", String(payload.brandId || 0));
    formData.append("ColorId", String(payload.colorId || 0));
    formData.append("SubCategoryId", String(payload.subCategoryId || 0));
    if (images && images.length > 0) {
      images.forEach((file) => formData.append("Images", file));
    }
    const { data } = await axiosRequest.post("/Product/add-product", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return ensureApiSuccess(data, "Failed to create product.");
  },

  update: async (id: number, payload: ProductSavePayload) => {
    const params: Record<string, unknown> = {
      Id: id,
      ProductName: payload.productName,
      Description: payload.description || "",
      Price: payload.price || 0,
      Code: payload.code || "",
      HasDiscount: Boolean(payload.hasDiscount),
      Quantity: payload.quantity || 0,
      BrandId: payload.brandId || 0,
      ColorId: payload.colorId || 0,
      SubCategoryId: payload.subCategoryId || 0,
    };
    if (payload.discountPrice != null)
      params.DiscountPrice = payload.discountPrice;
    if (payload.weight) params.Weight = payload.weight;
    if (payload.size) params.Size = payload.size;
    const { data } = await axiosRequest.put("/Product/update-product", null, {
      params,
    });
    return ensureApiSuccess(data, "Failed to update product.");
  },

  remove: async (id: number) => {
    const { data } = await axiosRequest.delete("/Product/delete-product", {
      params: { id },
    });
    return ensureApiSuccess(data, "Failed to delete product.");
  },

  addImages: async (productId: number, files: File[]) => {
    const formData = new FormData();
    formData.append("ProductId", String(productId));
    files.forEach((file) => formData.append("Files", file));
    const { data } = await axiosRequest.post(
      "/Product/add-image-to-product",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return ensureApiSuccess(data, "Failed to add product images.");
  },

  removeImage: async (imageId: number) => {
    const { data } = await axiosRequest.delete(
      "/Product/delete-image-from-product",
      { params: { imageId } },
    );
    return ensureApiSuccess(data, "Failed to delete product image.");
  },
};

export const adminUserApi = {
  list: async (params?: {
    UserName?: string;
    PageNumber?: number;
    PageSize?: number;
  }) => paginated<UserProfile>("/UserProfile/get-user-profiles", params),

  get: async (id: string): Promise<UserProfile> => {
    const { data } = await axiosRequest.get<ApiEnvelope<UserProfile>>(
      "/UserProfile/get-user-profile-by-id",
      { params: { id } },
    );
    return data?.data;
  },

  roles: async (): Promise<Role[]> => {
    const { data } = await axiosRequest.get<ApiEnvelope<Role[]>>(
      "/UserProfile/get-user-roles",
    );
    return data?.data || [];
  },

  addRole: async (userId: string, roleId: string) => {
    const { data } = await axiosRequest.post(
      "/UserProfile/addrole-from-user",
      null,
      { params: { UserId: userId, RoleId: roleId } },
    );
    return ensureApiSuccess(data, "Failed to add user role.");
  },

  removeRole: async (userId: string, roleId: string) => {
    const { data } = await axiosRequest.delete(
      "/UserProfile/remove-role-from-user",
      { params: { UserId: userId, RoleId: roleId } },
    );
    return ensureApiSuccess(data, "Failed to remove user role.");
  },

  remove: async (id: string) => {
    const { data } = await axiosRequest.delete("/UserProfile/delete-user", {
      params: { id },
    });
    return ensureApiSuccess(data, "Failed to delete user.");
  },
};
