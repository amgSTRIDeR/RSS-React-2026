import type { Cart, Item, Items } from './types';

export interface PartStatus {
  key: string;
  owned: boolean;
  children: PartStatus[];
}

export interface RecipeMatch {
  item: Item;
  parts: PartStatus[];
  ownedCount: number;
  missingCost: number;
}

/** Walk nested recipes, consuming each available unit at most once per suggestion. */
export function matchRecipe(item: Item, items: Items, cart: Cart): RecipeMatch {
  const available = { ...cart };
  let ownedCount = 0;
  let ownedValue = 0;

  function visit(key: string, ancestors: Set<string>): PartStatus {
    const component = items[key];
    if ((available[key] ?? 0) > 0 && component) {
      available[key] -= 1;
      ownedCount += 1;
      ownedValue += component.cost;
      return { key, owned: true, children: [] };
    }
    if (!component?.components.length || ancestors.has(key))
      return { key, owned: false, children: [] };
    const next = new Set(ancestors).add(key);
    const children = component.components.map((part) => visit(part, next));
    return { key, owned: children.every((part) => part.owned), children };
  }

  const parts = item.components.map((key) => visit(key, new Set([item.key])));
  return { item, parts, ownedCount, missingCost: Math.max(0, item.cost - ownedValue) };
}

export function suggestRecipes(items: Items, cart: Cart): RecipeMatch[] {
  const matches = Object.values(items)
    .filter((item) => item.created && item.components.length > 0)
    .map((item) => matchRecipe(item, items, cart))
    .filter((match) => match.ownedCount > 0);
  return matches.toSorted((a, b) => b.ownedCount - a.ownedCount || a.missingCost - b.missingCost);
}
