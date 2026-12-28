import fallback from './data/opendota-items.json';
import cachedImages from './data/cached-images.json';
import type { Item, Items } from './types';

const CDN = 'https://cdn.cloudflare.steamstatic.com';
const localImages = new Set(cachedImages);
const ENDPOINT = 'https://api.opendota.com/api/constants/items';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Validate the network response before using it in the interface. */
export function parseItems(data: unknown): Items {
  if (!isRecord(data)) throw new Error('Invalid item catalog');
  const items: Items = {};
  for (const [key, value] of Object.entries(data)) {
    if (!isRecord(value) || !text(value.dname) || !text(value.img)) continue;
    if (key.startsWith('recipe_') || typeof value.cost !== 'number' || value.cost <= 0) continue;
    const image = text(value.img);
    if (!image.startsWith('/apps/dota2/')) continue;
    const attributes = Array.isArray(value.attrib)
      ? value.attrib.flatMap((attribute: unknown) => {
          if (!isRecord(attribute)) return [];
          const display = text(attribute.display);
          const amount = text(attribute.value);
          return display && amount ? [display.replaceAll('{value}', amount)] : [];
        })
      : [];
    const components = Array.isArray(value.components)
      ? value.components.filter((part: unknown): part is string => typeof part === 'string')
      : [];
    const item: Item = {
      key,
      name: text(value.dname),
      image: localImages.has(key) ? `/items/${key}.png` : CDN + image,
      cost: value.cost,
      attributes,
      description: text(value.lore),
      components,
      created: value.created === true,
    };
    items[key] = item;
  }
  return items;
}

export const fallbackItems = parseItems(fallback);

export async function fetchItems(signal?: AbortSignal): Promise<Items> {
  const response = await fetch(ENDPOINT, { signal });
  if (!response.ok) throw new Error('OpenDota is unavailable');
  const data: unknown = await response.json();
  const items = parseItems(data);
  if (Object.keys(items).length === 0) throw new Error('Empty item catalog');
  return items;
}
