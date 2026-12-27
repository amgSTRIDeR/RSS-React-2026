/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import { useCallback, useEffect } from 'react';
import { ShopView } from './components/ShopView';
import {
  itemAdded,
  loadItems,
  quantityChanged,
  selectCart,
  selectItems,
  selectStatus,
  useAppDispatch,
  useAppSelector,
} from './store/store';

export function App() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectItems);
  const cart = useAppSelector(selectCart);
  const status = useAppSelector(selectStatus);

  useEffect(() => {
    void dispatch(loadItems());
  }, [dispatch]);

  const add = useCallback(
    (key: string) => {
      dispatch(itemAdded(key));
    },
    [dispatch],
  );
  const setQuantity = useCallback(
    (key: string, quantity: number) => {
      dispatch(quantityChanged({ key, quantity }));
    },
    [dispatch],
  );
  const retry = useCallback(() => {
    void dispatch(loadItems());
  }, [dispatch]);

  return (
    <ShopView
      items={items}
      cart={cart}
      add={add}
      setQuantity={setQuantity}
      status={status}
      retry={retry}
    />
  );
}
