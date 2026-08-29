import { createAsyncThunk } from "@reduxjs/toolkit";
import { axiosRequest } from "../utils/token";
import type { ProductsResponse } from "../types/api";

export const getProducts = createAsyncThunk(
  "products/getProducts",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosRequest.get<ProductsResponse>("/Product/get-products", {
        params: { PageSize: 200 }
      });
      const products = data?.data?.products || [];
      const colors = data?.data?.colors || [];
      const brands = data?.data?.brands || [];
      const minMaxPrice = data?.data?.minMaxPrice || { minPrice: 0, maxPrice: 100000 };
      return { products, colors, brands, minMaxPrice };
    } catch (error: any) {
      console.error(error);
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (id: number, { dispatch, rejectWithValue }: any) => {
    try {
      await axiosRequest.delete("/Product/delete-product", { params: { id } });
      dispatch(getProducts());
    } catch (error: any) {
      console.error(error);
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (state: any, { dispatch, rejectWithValue }) => {
    const formData = new FormData();
    formData.append("ProductName", state.productName || "");
    formData.append("Description", state.description || "");
    formData.append("Price", String(Number(state.price) || 0));
    formData.append("Code", state.code || "0");
    formData.append("HasDiscount", String(Boolean(state.hasDiscount)));
    if (state.discountPrice) formData.append("DiscountPrice", String(Number(state.discountPrice)));
    if (state.quantity) formData.append("Quantity", String(Number(state.quantity)));
    if (state.weight) formData.append("Weight", state.weight);
    if (state.size) formData.append("Size", state.size);
    if (state.brandId) formData.append("BrandId", String(state.brandId));
    if (state.colorId) formData.append("ColorId", String(state.colorId));
    if (state.subCategoryId) formData.append("SubCategoryId", String(state.subCategoryId));

    const images = Array.isArray(state.file) ? state.file : (state.file ? [state.file] : []);
    images.forEach((img: any) => formData.append("Images", img));

    try {
      await axiosRequest.post("/Product/add-product", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      dispatch(getProducts());
    } catch (error: any) {
      console.error(error);
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async (state: any, { dispatch, rejectWithValue }) => {
    const params: Record<string, any> = {
      Id: state.id,
      ProductName: state.productName,
      Description: state.description || "",
      Price: Number(state.price) || 0,
      Code: state.code || "0",
      HasDiscount: Boolean(state.hasDiscount),
      BrandId: Number(state.brandId) || 0,
      ColorId: Number(state.colorId) || 0,
      SubCategoryId: Number(state.subCategoryId) || 0,
      Quantity: Number(state.quantity) || 0,
    };
    if (state.discountPrice) params.DiscountPrice = Number(state.discountPrice);
    if (state.weight) params.Weight = state.weight;
    if (state.size) params.Size = state.size;

    try {
      await axiosRequest.put("/Product/update-product", null, { params });
      dispatch(getProducts());
    } catch (error: any) {
      console.error(error);
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);
