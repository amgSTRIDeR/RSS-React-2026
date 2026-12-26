import { configureStore, createSlice } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';

const products = createSlice({
  name: 'products',
  initialState: { items: [] as { id: string; name: string }[] },
  reducers: {},
});
const cart = createSlice({
  name: 'cart',
  initialState: { quantities: {} as Record<string, number> },
  reducers: {},
});
export const store = configureStore({
  reducer: { products: products.reducer, cart: cart.reducer },
});
export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const selectProductCount = (state: RootState) => state.products.items.length;
