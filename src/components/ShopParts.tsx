import { memo } from 'react';
import type { PartStatus, RecipeMatch } from '../recipes';
import type { Item, Items } from '../types';

export function Gold({ amount }: { amount: number }) {
  return (
    <span className="gold">
      <span aria-hidden="true">●</span> {amount.toLocaleString('ru-RU')} <small>з.</small>
    </span>
  );
}

export function ItemImage({ item }: { item: Item }) {
  return <img className="item-image" src={item.image} alt="" loading="lazy" />;
}

export const ItemPlaque = memo(function ItemPlaque({
  item,
  onAdd,
  onDetails,
}: {
  item: Item;
  onAdd: (key: string) => void;
  onDetails: (key: string) => void;
}) {
  return (
    <article className="plaque">
      <button
        className="item-preview"
        onClick={() => onDetails(item.key)}
        aria-label={`Характеристики: ${item.name}`}
      >
        <ItemImage item={item} />
        <span>{item.name}</span>
      </button>
      <Gold amount={item.cost} />
      <button className="brass-button" onClick={() => onAdd(item.key)}>
        ＋ В корзину
      </button>
    </article>
  );
});

function RecipePart({ part, items }: { part: PartStatus; items: Items }) {
  const item = items[part.key];
  const label = part.owned
    ? part.children.length > 0
      ? 'Можно собрать'
      : '✓ В корзине'
    : 'Не хватает';
  return (
    <div className={part.owned ? 'part owned' : 'part missing'}>
      {item && <ItemImage item={item} />}
      <span>{item?.name ?? part.key}</span>
      <small>{label}</small>
      {part.children.length > 0 && (
        <details>
          <summary>Состав</summary>
          {part.children.map((child, index) => (
            <RecipePart key={`${child.key}-${index}`} part={child} items={items} />
          ))}
        </details>
      )}
    </div>
  );
}

export function RecipeCard({ match, items }: { match: RecipeMatch; items: Items }) {
  return (
    <article className="recipe-card">
      <div className="recipe-heading">
        <ItemImage item={match.item} />
        <strong>{match.item.name}</strong>
      </div>
      <div className="parts">
        {match.parts.map((part, index) => (
          <RecipePart key={`${part.key}-${index}`} part={part} items={items} />
        ))}
      </div>
      <div className="recipe-cost">
        Дополнительно <Gold amount={match.missingCost} />
      </div>
    </article>
  );
}
