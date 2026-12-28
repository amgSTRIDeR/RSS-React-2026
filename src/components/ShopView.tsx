import { useCallback, useEffect, useMemo, useState } from 'react';
import { suggestRecipes } from '../recipes';
import { useTheme } from '../theme/ThemeContext';
import type { Cart, Items } from '../types';
import { Catalog } from './Catalog';
import { Gold, ItemImage, RecipeCard } from './ShopParts';

interface ShopViewProps {
  items: Items;
  cart: Cart;
  add: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  status: 'loading' | 'ready' | 'offline';
  retry: () => void;
}

function ShopHeader({ section }: { section: 'catalog' | 'recipes' }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="topbar">
      <div className="brand">
        <span aria-hidden="true">✦</span> Secret Shop
      </div>
      <nav aria-label="Разделы магазина">
        <a href="#catalog" aria-current={section === 'catalog' ? 'page' : undefined}>
          Лавка
        </a>
        <a href="#recipes" aria-current={section === 'recipes' ? 'page' : undefined}>
          Сборки
        </a>
      </nav>
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Переключить тему">
        {theme === 'dark' ? '☀ Светлая тема' : '☾ Тёмная тема'}
      </button>
    </header>
  );
}

function RecipeList({ items, cart }: { items: Items; cart: Cart }) {
  const matches = useMemo(() => suggestRecipes(items, cart), [items, cart]);
  return (
    <div className="parchment build-list">
      <h1>Доступные сборки</h1>
      <p>Подбор по составляющим из корзины.</p>
      {matches.length === 0 && <p>Добавь базовый предмет в корзину, чтобы увидеть варианты.</p>}
      {matches.map((match) => (
        <RecipeCard key={match.item.key} match={match} items={items} />
      ))}
    </div>
  );
}

function CartRow({
  item,
  quantity,
  setQuantity,
}: {
  item: Items[string];
  quantity: number;
  setQuantity: (key: string, quantity: number) => void;
}) {
  return (
    <div className="cart-row">
      <ItemImage item={item} />
      <div className="cart-name">
        <strong>{item.name}</strong>
        <Gold amount={item.cost * quantity} />
      </div>
      <div className="quantity">
        <button
          aria-label={`Уменьшить ${item.name}`}
          onClick={() => setQuantity(item.key, quantity - 1)}
        >
          −
        </button>
        <span>{quantity}</span>
        <button
          aria-label={`Увеличить ${item.name}`}
          onClick={() => setQuantity(item.key, quantity + 1)}
        >
          ＋
        </button>
      </div>
      <button
        className="remove"
        aria-label={`Удалить ${item.name}`}
        onClick={() => setQuantity(item.key, 0)}
      >
        ×
      </button>
    </div>
  );
}

function CartPanel({
  items,
  cart,
  setQuantity,
}: {
  items: Items;
  cart: Cart;
  setQuantity: (key: string, quantity: number) => void;
}) {
  const entries = Object.entries(cart).flatMap(([key, quantity]) =>
    items[key] && quantity > 0 ? [{ item: items[key], quantity }] : [],
  );
  const count = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const total = entries.reduce((sum, entry) => sum + entry.item.cost * entry.quantity, 0);
  return (
    <section className="parchment cart-panel">
      <h2>
        Твоя корзина <span className="count">{count}</span>
      </h2>
      {entries.length === 0 && <p>Пока пусто. Торговец терпеливо ждёт.</p>}
      {entries.map(({ item, quantity }) => (
        <CartRow key={item.key} item={item} quantity={quantity} setQuantity={setQuantity} />
      ))}
      <div className="cart-total">
        <strong>Итого</strong>
        <Gold amount={total} />
      </div>
    </section>
  );
}

function ShopAside({
  items,
  cart,
  setQuantity,
  lastAdded,
  matches,
}: {
  items: Items;
  cart: Cart;
  setQuantity: (key: string, quantity: number) => void;
  lastAdded: boolean;
  matches: ReturnType<typeof suggestRecipes>;
}) {
  return (
    <aside className="side-area" aria-label="Торговец и корзина">
      <div className="merchant-space">
        <p className="merchant-quote" aria-live="polite">
          {lastAdded ? 'Отличный выбор. Курьер уже нервничает.' : 'Загляни в мою лавку, герой!'}
        </p>
      </div>
      <CartPanel items={items} cart={cart} setQuantity={setQuantity} />
      {matches.length > 0 && (
        <section className="parchment suggestions">
          <h2>Подсказка торговца</h2>
          <RecipeCard match={matches[0]} items={items} />
          {matches.length > 1 && (
            <a className="brass-button" href="#recipes">
              Все сборки ({matches.length})
            </a>
          )}
        </section>
      )}
    </aside>
  );
}

export function ShopView({ items, cart, add, setQuantity, status, retry }: ShopViewProps) {
  const [lastAdded, setLastAdded] = useState(false);
  const [section, setSection] = useState<'catalog' | 'recipes'>(() =>
    window.location.hash === '#recipes' ? 'recipes' : 'catalog',
  );
  useEffect(() => {
    const syncSection = () =>
      setSection(window.location.hash === '#recipes' ? 'recipes' : 'catalog');
    window.addEventListener('hashchange', syncSection);
    return () => window.removeEventListener('hashchange', syncSection);
  }, []);
  const matches = useMemo(() => suggestRecipes(items, cart), [items, cart]);
  const addItem = useCallback(
    (key: string) => {
      add(key);
      setLastAdded(true);
    },
    [add],
  );
  return (
    <div className="shop-app">
      <ShopHeader section={section} />
      <div className="shop-scene">
        <main className="shop-layout">
          <section
            className="catalog-area"
            aria-label={section === 'catalog' ? 'Каталог' : 'Сборки'}
          >
            {section === 'catalog' ? (
              <Catalog items={items} cart={cart} addItem={addItem} status={status} retry={retry} />
            ) : (
              <RecipeList items={items} cart={cart} />
            )}
          </section>
          <ShopAside
            items={items}
            cart={cart}
            setQuantity={setQuantity}
            lastAdded={lastAdded}
            matches={matches}
          />
        </main>
      </div>
    </div>
  );
}
