import {
  configureStore,
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { fallbackItems, fetchItems } from '../api';
import type { Cart, Items } from '../types';

const CART_KEY = 'secret-shop-cart-v1';
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;
type Status = 'loading' | 'ready' | 'offline';

export function readCart(storage?: StoragePort): Cart {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(CART_KEY) ?? '{}');
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
    return Object.fromEntries(
      Object.entries(raw).filter(
        ([key, value]: [string, unknown]) =>
          /^[a-z0-9_]+$/u.test(key) &&
          Object.hasOwn(fallbackItems, key) &&
          typeof value === 'number' &&
          Number.isInteger(value) &&
          value > 0 &&
          value <= 99,
      ),
    );
  } catch {
    return {};
  }
}

export const loadItems = createAsyncThunk<Items, void, { state: { products: { status: Status } } }>(
  'products/load',
  (_, { signal }) => fetchItems(signal),
  { condition: (_, { getState }) => getState().products.status !== 'loading' },
);

const productsSlice = createSlice({
  name: 'products',
  initialState: { items: fallbackItems, status: 'ready' as Status },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadItems.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadItems.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'ready';
      })
      .addCase(loadItems.rejected, (state) => {
        state.status = 'offline';
      });
  },
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { quantities: {} as Cart },
  reducers: {
    itemAdded(state, action: PayloadAction<string>) {
      const key = action.payload;
      if (!/^[a-z0-9_]+$/u.test(key) || key === '__proto__') return;
      state.quantities[key] = Math.min(99, (state.quantities[key] ?? 0) + 1);
    },
    quantityChanged(state, action: PayloadAction<{ key: string; quantity: number }>) {
      const { key, quantity } = action.payload;
      if (!Object.hasOwn(state.quantities, key) || !Number.isFinite(quantity)) return;
      if (quantity <= 0) delete state.quantities[key];
      else state.quantities[key] = Math.min(99, Math.floor(quantity));
    },
  },
});

export const { itemAdded, quantityChanged } = cartSlice.actions;
export function createAppStore(storage?: StoragePort) {
  const store = configureStore({
    reducer: { products: productsSlice.reducer, cart: cartSlice.reducer },
    preloadedState: {
      products: { items: fallbackItems, status: 'ready' as Status },
      cart: { quantities: readCart(storage) },
    },
  });
  let previous = store.getState().cart.quantities;
  store.subscribe(() => {
    const current = store.getState().cart.quantities;
    if (current === previous) return;
    previous = current;
    try {
      storage?.setItem(CART_KEY, JSON.stringify(current));
    } catch {
      // Storage can be disabled or full. The in-memory cart still works.
    }
  });
  return store;
}

function browserStorage(): StoragePort | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export const store = createAppStore(browserStorage());
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export const selectItems = (state: RootState) => state.products.items;
export const selectStatus = (state: RootState) => state.products.status;
export const selectCart = (state: RootState) => state.cart.quantities;
