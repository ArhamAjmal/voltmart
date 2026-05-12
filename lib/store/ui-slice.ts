import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  cartOpen: boolean;
  wishlistOpen: boolean;
}

const initialState: UIState = { cartOpen: false, wishlistOpen: false };

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.cartOpen = action.payload;
    },
    toggleCart: (state) => {
      state.cartOpen = !state.cartOpen;
    },
    setWishlistOpen: (state, action: PayloadAction<boolean>) => {
      state.wishlistOpen = action.payload;
    },
    toggleWishlistDrawer: (state) => {
      state.wishlistOpen = !state.wishlistOpen;
    },
  },
});

export const { setCartOpen, toggleCart, setWishlistOpen, toggleWishlistDrawer } =
  uiSlice.actions;
export default uiSlice.reducer;

export const selectCartOpen = (s: { ui: UIState }) => s.ui.cartOpen;
export const selectWishlistOpen = (s: { ui: UIState }) => s.ui.wishlistOpen;
