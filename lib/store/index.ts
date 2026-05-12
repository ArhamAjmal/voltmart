"use client";

import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";

import cartReducer from "./cart-slice";
import wishlistReducer from "./wishlist-slice";
import uiReducer from "./ui-slice";

/**
 * redux-persist requires `localStorage` which doesn't exist during SSR.
 * Use a no-op fallback on the server so persist can initialize safely.
 */
const noopStorage = {
  getItem: () => Promise.resolve(null),
  setItem: () => Promise.resolve(),
  removeItem: () => Promise.resolve(),
};

const persistStorage =
  typeof window === "undefined"
    ? createWebStorage("local") || noopStorage
    : storage;

const rootReducer = combineReducers({
  cart: persistReducer(
    { key: "voltstore.cart", storage: persistStorage, version: 1 },
    cartReducer
  ),
  wishlist: persistReducer(
    { key: "voltstore.wishlist", storage: persistStorage, version: 1 },
    wishlistReducer
  ),
  ui: uiReducer, // not persisted on purpose
});

export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefault) =>
      getDefault({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const persistApp = (store: AppStore) => persistStore(store);
