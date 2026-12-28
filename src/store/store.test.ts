import { describe, expect, it } from 'vitest';
import { createAppStore, itemAdded, quantityChanged, readCart, selectCart } from './store';

describe('cart store', () => {
  it('adds, changes, removes and persists items', () => {
    localStorage.clear();
    const store = createAppStore(localStorage);
    store.dispatch(itemAdded('boots'));
    store.dispatch(itemAdded('boots'));
    expect(selectCart(store.getState())).toEqual({ boots: 2 });
    expect(selectCart(createAppStore(localStorage).getState())).toEqual({ boots: 2 });
    store.dispatch(quantityChanged({ key: 'boots', quantity: 4 }));
    expect(selectCart(store.getState()).boots).toBe(4);
    store.dispatch(quantityChanged({ key: 'boots', quantity: 0 }));
    expect(selectCart(store.getState())).toEqual({});
  });

  it('rejects invalid storage and invalid updates', () => {
    const storage = { getItem: () => '{broken', setItem: () => {} };
    expect(readCart(storage)).toEqual({});
    expect(readCart({ ...storage, getItem: () => '{"boots":2,"blink":-1,"bad":5}' })).toEqual({
      boots: 2,
    });
    const store = createAppStore();
    store.dispatch(itemAdded('__proto__'));
    store.dispatch(quantityChanged({ key: 'boots', quantity: NaN }));
    expect(selectCart(store.getState())).toEqual({});
    store.dispatch(itemAdded('boots'));
    store.dispatch(quantityChanged({ key: 'boots', quantity: 1000 }));
    expect(selectCart(store.getState()).boots).toBe(99);
  });
});
