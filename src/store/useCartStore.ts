import { create } from "zustand";
import { fetchApi } from "@/lib/api";

export interface CartProduct {
  id: string;
  name: string;
  price: string;
  imageUrls: string | null;
  stock: number;
}

export interface CartItemData {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  price: string;
  note: string | null;
  product: CartProduct;
}

export interface CartData {
  id: string;
  userId: string;
  items: CartItemData[];
}

interface CartApiResponse {
  data: CartData | { items: CartItemData[] };
}

function isFullCart(data: CartData | { items: CartItemData[] }): data is CartData {
  return "id" in data && "userId" in data;
}

interface CartState {
  cart: CartData | null;
  isLoading: boolean;
  isMutating: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (
    productId: string,
    quantity: number,
    note?: string | null
  ) => Promise<void>;
  updateItem: (
    itemId: string,
    data: { quantity?: number; note?: string | null }
  ) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()((set, get) => ({
  cart: null,
  isLoading: false,
  isMutating: false,

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const res = await fetchApi<CartApiResponse>("/api/carts");
      set({ cart: isFullCart(res.data) ? res.data : null });
    } catch {
      set({ cart: null });
    } finally {
      set({ isLoading: false });
    }
  },

  addToCart: async (productId, quantity, note) => {
    try {
      set({ isMutating: true });
      const res = await fetchApi<CartApiResponse>("/api/carts", {
        method: "POST",
        data: { productId, quantity, note },
      });
      if (isFullCart(res.data)) set({ cart: res.data });
    } finally {
      set({ isMutating: false });
    }
  },

  updateItem: async (itemId, data) => {
    try {
      set({ isMutating: true });
      const res = await fetchApi<CartApiResponse>(
        `/api/carts/items/${itemId}`,
        { method: "PATCH", data }
      );
      if (isFullCart(res.data)) set({ cart: res.data });
    } finally {
      set({ isMutating: false });
    }
  },

  removeItem: async (itemId) => {
    try {
      set({ isMutating: true });
      const res = await fetchApi<CartApiResponse>(
        `/api/carts/items/${itemId}`,
        { method: "DELETE" }
      );
      if (isFullCart(res.data)) set({ cart: res.data });
    } finally {
      set({ isMutating: false });
    }
  },

  itemCount: () => {
    const { cart } = get();
    if (!cart?.items) return 0;
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
