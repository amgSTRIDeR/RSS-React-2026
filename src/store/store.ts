import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import type { Cart, Items } from '../types';
import { fallbackItems, fetchItems } from '../api';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const loadItems = createAsyncThunk('products/load', () => fetchItems());
const products = createSlice({
  name: 'products',
  initialState: { items: fallbackItems, status: 'ready' as 'ready' | 'loading' | 'offline' },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loadItems.pending, (state) => {
      state.status = 'loading';
    });
    builder.addCase(loadItems.fulfilled, (state, action) => {
      state.items = action.payload;
      state.status = 'ready';
    });
    builder.addCase(loadItems.rejected, (state) => {
      state.status = 'offline';
    });
  },
});
const cart = createSlice({
  name: 'cart',
  initialState: { quantities: {} as Cart },
  reducers: {
    itemAdded(state, action: PayloadAction<string>) {
      state.quantities[action.payload] = Math.min(99, (state.quantities[action.payload] ?? 0) + 1);
    },
    quantityChanged(state, action: PayloadAction<{ key: string; quantity: number }>) {
      const { key, quantity } = action.payload;
      if (quantity <= 0) delete state.quantities[key];
      else state.quantities[key] = Math.min(99, Math.floor(quantity));
    },
  },
});
export const { itemAdded, quantityChanged } = cart.actions;
export const store = configureStore({
  reducer: { products: products.reducer, cart: cart.reducer },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const selectItems = (state: RootState): Items => state.products.items;
export const selectStatus = (state: RootState) => state.products.status;
export const selectCart = (state: RootState) => state.cart.quantities;
