import { describe, expect, it } from 'vitest';
import { fallbackItems } from './api';
import { matchRecipe, suggestRecipes } from './recipes';
import type { Item, Items } from './types';

const make = (key: string, cost: number, components: string[]): Item => ({
  key,
  name: key,
  cost,
  components,
  image: '',
  attributes: [],
  description: '',
  created: components.length > 0,
});

describe('recipes', () => {
  it('finds Power Treads and calculates missing value', () => {
    const match = matchRecipe(fallbackItems.power_treads, fallbackItems, { boots: 1, gloves: 1 });
    expect(match.parts.map((part) => part.owned)).toEqual([true, true, false]);
    expect(match.missingCost).toBe(450);
    expect(
      suggestRecipes(fallbackItems, { boots: 1 }).some(
        (entry) => entry.item.key === 'power_treads',
      ),
    ).toBe(true);
  });

  it('consumes duplicate and nested parts only once', () => {
    const items: Items = {
      a: make('a', 10, []),
      b: make('b', 25, ['a', 'a']),
      c: make('c', 40, ['b', 'a']),
    };
    const match = matchRecipe(items.c, items, { a: 2 });
    expect(match.ownedCount).toBe(2);
    expect(match.parts[0].owned).toBe(true);
    expect(match.parts[1].owned).toBe(false);
    expect(match.missingCost).toBe(20);
  });
});
