import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface WishlistItem {
  productId: string;
  slug: string;
  name: string;
  brand?: string;
  price: number;
  comparePrice?: number | null;
  imageUrl?: string | null;
  rating?: number;
  reviewCount?: number;
  addedAt: number;
}

interface WishlistState {
  items: WishlistItem[];
}

const initialState: WishlistState = { items: [] };

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<Omit<WishlistItem, "addedAt">>) => {
      const idx = state.items.findIndex((i) => i.productId === action.payload.productId);
      if (idx >= 0) {
        state.items.splice(idx, 1);
      } else {
        state.items.unshift({ ...action.payload, addedAt: Date.now() });
      }
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    clearWishlist: (state) => {
      state.items = [];
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;

export const selectWishlistItems = (s: { wishlist: WishlistState }) => s.wishlist.items;
export const selectWishlistCount = (s: { wishlist: WishlistState }) => s.wishlist.items.length;
export const selectIsWishlisted = (productId: string) => (s: { wishlist: WishlistState }) =>
  s.wishlist.items.some((i) => i.productId === productId);
