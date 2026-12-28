import { useCallback, useEffect, useMemo, useState } from 'react';
import { suggestRecipes } from '../recipes';
import { useTheme } from '../theme/ThemeContext';
import type { Cart, Items } from '../types';
import { Catalog } from './Catalog';
import { Gold, ItemImage, RecipeCard } from './ShopParts';

const IDLE_LINE = 'Psst, hero. Gold in, power out. No refunds, no feelings.';
const PURCHASE_LINES = [
  'Excellent choice. Your support will never know.',
  'Bought it? Now go feed someone else for once.',
  'Another item! The courier just filed a complaint.',
  'Sold! Please do not sell it back for half price in five minutes.',
  'Ah, a fellow believer in "one more item and I win".',
  'Fine purchase. I would still buy wards, but who listens to me.',
];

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
      <nav aria-label="Shop sections">
        <a href="#catalog" aria-current={section === 'catalog' ? 'page' : undefined}>
          Shop
        </a>
        <a href="#recipes" aria-current={section === 'recipes' ? 'page' : undefined}>
          Builds
        </a>
      </nav>
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === 'dark' ? '☀ Light side' : '☾ Dark side'}
      </button>
    </header>
  );
}

function RecipeList({ items, cart }: { items: Items; cart: Cart }) {
  const matches = useMemo(() => suggestRecipes(items, cart), [items, cart]);
  return (
    <div className="parchment build-list">
      <h1>Available builds</h1>
      <p className="subtitle">Recipes based on what&apos;s in your stash.</p>
      {matches.length === 0 && (
        <p className="flavor">
          Buy a basic item and I&apos;ll show you what it could become. Dreams cost extra.
        </p>
      )}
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
          aria-label={`Decrease ${item.name}`}
          onClick={() => setQuantity(item.key, quantity - 1)}
        >
          −
        </button>
        <span>{quantity}</span>
        <button
          aria-label={`Increase ${item.name}`}
          onClick={() => setQuantity(item.key, quantity + 1)}
        >
          ＋
        </button>
      </div>
      <button
        className="remove"
        aria-label={`Remove ${item.name}`}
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
        Your stash <span className="count">{count}</span>
      </h2>
      {entries.length === 0 && (
        <p className="flavor">Your stash is empty. The merchant is pretending not to judge.</p>
      )}
      {entries.map(({ item, quantity }) => (
        <CartRow key={item.key} item={item} quantity={quantity} setQuantity={setQuantity} />
      ))}
      <div className="cart-total">
        <strong>Total</strong>
        <Gold amount={total} />
      </div>
    </section>
  );
}

function ShopAside({
  items,
  cart,
  setQuantity,
  quote,
  matches,
}: {
  items: Items;
  cart: Cart;
  setQuantity: (key: string, quantity: number) => void;
  quote: string;
  matches: ReturnType<typeof suggestRecipes>;
}) {
  return (
    <aside className="side-area" aria-label="Merchant and stash">
      <div className="merchant-card">
        <div className="merchant-portrait" aria-hidden="true" />
        <p className="merchant-quote" aria-live="polite">
          {quote}
        </p>
      </div>
      <CartPanel items={items} cart={cart} setQuantity={setQuantity} />
      {matches.length > 0 && (
        <section className="parchment suggestions">
          <h2>Merchant&apos;s tip</h2>
          <RecipeCard match={matches[0]} items={items} />
          {matches.length > 1 && (
            <a className="brass-button" href="#recipes">
              All builds ({matches.length})
            </a>
          )}
        </section>
      )}
    </aside>
  );
}

export function ShopView({ items, cart, add, setQuantity, status, retry }: ShopViewProps) {
  const [purchases, setPurchases] = useState(0);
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
      setPurchases((count) => count + 1);
    },
    [add],
  );
  const quote =
    purchases === 0 ? IDLE_LINE : PURCHASE_LINES[(purchases - 1) % PURCHASE_LINES.length];
  return (
    <div className="shop-app">
      <ShopHeader section={section} />
      <div className="shop-scene">
        <main className="shop-layout">
          <section
            className="catalog-area"
            aria-label={section === 'catalog' ? 'Catalog' : 'Builds'}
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
            quote={quote}
            matches={matches}
          />
        </main>
      </div>
    </div>
  );
}
