/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import { useEffect } from 'react';
import {
  itemAdded,
  loadItems,
  quantityChanged,
  selectCart,
  selectItems,
  useAppDispatch,
  useAppSelector,
} from './store/store';

export function App() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectItems);
  const cart = useAppSelector(selectCart);
  useEffect(() => {
    void dispatch(loadItems());
  }, [dispatch]);
  const featured = ['boots', 'gloves', 'belt_of_strength', 'blink', 'power_treads', 'mystic_staff'];
  return (
    <main className="stage-page">
      <h1>Secret Shop</h1>
      <p>Выбери предмет на полке торговца.</p>
      <section className="stage-shelf" aria-label="Каталог">
        {featured.map((key) => {
          const item = items[key];
          if (!item) return null;
          return (
            <article className="stage-item" key={key}>
              <img src={item.image} alt="" />
              <h2>{item.name}</h2>
              <p>{item.cost} золота</p>
              <button onClick={() => dispatch(itemAdded(key))}>В корзину</button>
            </article>
          );
        })}
      </section>
      <section aria-label="Предметы в корзине">
        <h2>Предметы в корзине</h2>
        {Object.entries(cart).map(([key, quantity]) => (
          <div className="stage-row" key={key}>
            <span>
              {items[key]?.name ?? key} × {quantity}
            </span>
            <button onClick={() => dispatch(quantityChanged({ key, quantity: quantity - 1 }))}>
              −
            </button>
            <button onClick={() => dispatch(quantityChanged({ key, quantity: quantity + 1 }))}>
              ＋
            </button>
            <button onClick={() => dispatch(quantityChanged({ key, quantity: 0 }))}>Удалить</button>
          </div>
        ))}
      </section>
    </main>
  );
}
