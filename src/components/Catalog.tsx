import { useCallback, useMemo, useState } from 'react';
import { matchRecipe } from '../recipes';
import type { Cart, Items } from '../types';
import { ItemPlaque, RecipeCard } from './ShopParts';

const FEATURED = ['boots', 'gloves', 'belt_of_strength', 'blink', 'power_treads', 'mystic_staff'];
const PAGE_SIZE = 6;

type CatalogFilter = 'all' | 'components' | 'upgrades';

type CatalogProps = {
  items: Items;
  cart: Cart;
  addItem: (key: string) => void;
  status: 'loading' | 'ready' | 'offline';
  retry: () => void;
};

function CatalogTools({
  search,
  filter,
  setSearch,
  setFilter,
}: {
  search: string;
  filter: CatalogFilter;
  setSearch: (value: string) => void;
  setFilter: (value: CatalogFilter) => void;
}) {
  return (
    <div className="catalog-tools">
      <label className="search-label">
        <span className="sr-only">Search items</span>
        <input
          value={search}
          placeholder="Search items… (no, there's no Rapier for 50 gold)"
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div className="filters" aria-label="Catalog filter">
        {(
          [
            ['all', 'All'],
            ['components', 'Basics'],
            ['upgrades', 'Upgrades'],
          ] as const
        ).map(([value, label]) => (
          <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CatalogStatus({ status, retry }: Pick<CatalogProps, 'status' | 'retry'>) {
  if (status === 'offline') {
    return (
      <p className="notice">
        Showing the cached catalog — the courier got lost again.{' '}
        <button onClick={retry}>Retry</button>
      </p>
    );
  }
  return status === 'loading' ? (
    <p className="notice">Restocking shelves… the courier is walking. Slowly.</p>
  ) : null;
}

function CatalogPagination({
  currentPage,
  pageCount,
  setPage,
}: {
  currentPage: number;
  pageCount: number;
  setPage: (page: number) => void;
}) {
  return (
    <div className="pagination">
      <button disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
        ← Prev
      </button>
      <span>
        {currentPage + 1} / {pageCount}
      </span>
      <button disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>
        Next →
      </button>
    </div>
  );
}

function ItemDetails({
  item,
  items,
  cart,
  close,
}: {
  item: Items[string];
  items: Items;
  cart: Cart;
  close: () => void;
}) {
  return (
    <article className="detail parchment">
      <div className="detail-title">
        <h2>{item.name}</h2>
        <button onClick={close} aria-label="Close details">
          ×
        </button>
      </div>
      <p>{item.description}</p>
      <ul>
        {item.attributes.map((attribute, index) => (
          <li key={index}>{attribute}</li>
        ))}
      </ul>
      {item.components.length > 0 && (
        <RecipeCard match={matchRecipe(item, items, cart)} items={items} />
      )}
    </article>
  );
}

function useCatalog(items: Items, search: string, filter: CatalogFilter) {
  return useMemo(() => {
    const featured = FEATURED.flatMap((key) => (items[key] ? [items[key]] : []));
    const rest = Object.values(items).filter((item) => !FEATURED.includes(item.key));
    const query = search.trim().toLowerCase();
    return [...featured, ...rest].filter(
      (item) =>
        item.name.toLowerCase().includes(query) &&
        (filter === 'all' || (filter === 'upgrades' ? item.created : !item.created)),
    );
  }, [items, search, filter]);
}

export function Catalog({ items, cart, addItem, status, retry }: CatalogProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const catalog = useCatalog(items, search, filter);
  const detail = selected ? items[selected] : undefined;
  const pageCount = Math.max(1, Math.ceil(catalog.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const showDetails = useCallback((key: string) => {
    setSelected((current) => (current === key ? null : key));
  }, []);

  return (
    <>
      <div className="parchment catalog-panel">
        <CatalogTools
          search={search}
          filter={filter}
          setSearch={(value) => {
            setSearch(value);
            setPage(0);
          }}
          setFilter={(value) => {
            setFilter(value);
            setPage(0);
          }}
        />
        <CatalogStatus status={status} retry={retry} />
        <div className="shelf-grid">
          {catalog.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map((item) => (
            <ItemPlaque key={item.key} item={item} onAdd={addItem} onDetails={showDetails} />
          ))}
        </div>
        {catalog.length === 0 && (
          <p className="notice">
            Nothing found. Even the Secret Shop has limits. Try fewer typos and more gold.
          </p>
        )}
        <CatalogPagination currentPage={currentPage} pageCount={pageCount} setPage={setPage} />
      </div>
      {detail && (
        <ItemDetails item={detail} items={items} cart={cart} close={() => setSelected(null)} />
      )}
    </>
  );
}
