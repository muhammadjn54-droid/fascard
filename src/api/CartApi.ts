import { axiosRequest } from "../utils/token";

export const cartApi = {
  getCart: async () => {
    const { data } = await axiosRequest.get("/Cart/get-products-from-cart");
    return data?.data?.[0] || { productsInCart: [], totalProducts: 0, totalPrice: 0, totalDiscountPrice: 0 };
  },

  addToCart: async (productId: number) => {
    const { data } = await axiosRequest.post("/Cart/add-product-to-cart", null, { params: { id: productId } });
    return data;
  },

  increaseQuantity: async (productId: number) => {
    const { data } = await axiosRequest.put("/Cart/increase-product-in-cart", null, { params: { id: productId } });
    return data;
  },

  reduceQuantity: async (productId: number) => {
    const { data } = await axiosRequest.put("/Cart/reduce-product-in-cart", null, { params: { id: productId } });
    return data;
  },

  removeFromCart: async (productId: number) => {
    const { data } = await axiosRequest.delete("/Cart/delete-product-from-cart", { params: { id: productId } });
    return data;
  },

  clearCart: async () => {
    const { data } = await axiosRequest.delete("/Cart/clear-cart");
    return data;
  },
};
