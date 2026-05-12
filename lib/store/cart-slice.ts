import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand?: string;
  price: number;          // unit price snapshotted at add time
  comparePrice?: number | null;
  imageUrl?: string | null;
  variant?: string | null; // human label, e.g. "Obsidian / 256GB"
  variantKey?: string;     // dedupe key
  maxStock?: number;
  quantity: number;
}

export interface CouponState {
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  discount: number;
}

interface CartState {
  items: CartItem[];
  coupon: CouponState | null;
}

const initialState: CartState = { items: [], coupon: null };

const lineKey = (i: { productId: string; variantKey?: string }) =>
  `${i.productId}::${i.variantKey ?? ""}`;

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<CartItem>) => {
      const incoming = action.payload;
      const key = lineKey(incoming);
      const existing = state.items.find((i) => lineKey(i) === key);
      if (existing) {
        const next = existing.quantity + incoming.quantity;
        existing.quantity = Math.min(next, existing.maxStock ?? next);
      } else {
        state.items.push({
          ...incoming,
          quantity: Math.min(
            incoming.quantity,
            incoming.maxStock ?? incoming.quantity
          ),
        });
      }
    },
    incrementItem: (
      state,
      action: PayloadAction<{ productId: string; variantKey?: string }>
    ) => {
      const item = state.items.find((i) => lineKey(i) === lineKey(action.payload));
      if (item) item.quantity = Math.min(item.quantity + 1, item.maxStock ?? Infinity);
    },
    decrementItem: (
      state,
      action: PayloadAction<{ productId: string; variantKey?: string }>
    ) => {
      const item = state.items.find((i) => lineKey(i) === lineKey(action.payload));
      if (!item) return;
      item.quantity -= 1;
      if (item.quantity <= 0) {
        state.items = state.items.filter((i) => lineKey(i) !== lineKey(action.payload));
      }
    },
    setQuantity: (
      state,
      action: PayloadAction<{ productId: string; variantKey?: string; quantity: number }>
    ) => {
      const item = state.items.find((i) => lineKey(i) === lineKey(action.payload));
      if (!item) return;
      const q = Math.max(0, Math.min(action.payload.quantity, item.maxStock ?? Infinity));
      if (q <= 0) {
        state.items = state.items.filter((i) => lineKey(i) !== lineKey(action.payload));
      } else {
        item.quantity = q;
      }
    },
    removeItem: (
      state,
      action: PayloadAction<{ productId: string; variantKey?: string }>
    ) => {
      state.items = state.items.filter((i) => lineKey(i) !== lineKey(action.payload));
    },
    clearCart: (state) => {
      state.items = [];
      state.coupon = null;
    },
    applyCoupon: (state, action: PayloadAction<CouponState>) => {
      state.coupon = action.payload;
    },
    removeCoupon: (state) => {
      state.coupon = null;
    },
  },
});

export const {
  addItem,
  incrementItem,
  decrementItem,
  setQuantity,
  removeItem,
  clearCart,
  applyCoupon,
  removeCoupon,
} = cartSlice.actions;

export default cartSlice.reducer;

// ---------- selectors ----------
export const selectCartItems = (s: { cart: CartState }) => s.cart.items;
export const selectCartCount = (s: { cart: CartState }) =>
  s.cart.items.reduce((n, i) => n + i.quantity, 0);
export const selectCartSubtotal = (s: { cart: CartState }) =>
  s.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
export const selectCoupon = (s: { cart: CartState }) => s.cart.coupon;
