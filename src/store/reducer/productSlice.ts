import { createSlice } from "@reduxjs/toolkit";
import { getProducts } from "../../api/ProductApi";
import type { Product } from "../../types/api";

interface BrandItem {
  id: number;
  brandName: string;
}

interface ColorItem {
  id: number;
  colorName: string;
}

interface MinMaxPrice {
  minPrice: number;
  maxPrice: number;
}

interface ProductState {
  type: string;
  products: Product[];
  brands: BrandItem[];
  colors: ColorItem[];
  minMaxPrice: MinMaxPrice;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProductState = {
  type: localStorage.getItem("type") || "card",
  products: [],
  brands: [],
  colors: [],
  minMaxPrice: { minPrice: 0, maxPrice: 100000 },
  isLoading: false,
  error: null,
};

export const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    changeType: (state, action) => {
      state.type = action.payload == "card" ? "list" : "card";
      localStorage.setItem("type", state.type);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getProducts.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(getProducts.fulfilled, (state, action) => {
      state.isLoading = false;
      state.products = action.payload?.products ?? [];
      state.brands = action.payload?.brands ?? [];
      state.colors = action.payload?.colors ?? [];
      state.minMaxPrice = action.payload?.minMaxPrice ?? {
        minPrice: 0,
        maxPrice: 100000,
      };
    });
    builder.addCase(getProducts.rejected, (state, action) => {
      state.isLoading = false;
      state.error =
        typeof action.payload === "string"
          ? action.payload
          : "Failed to load products";
    });
  },
});

export const { actions: productActions } = productSlice;
export default productSlice.reducer;
