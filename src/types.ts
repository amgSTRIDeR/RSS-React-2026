/** An item key is the stable name used by OpenDota recipes. */
export interface Item {
  key: string;
  name: string;
  image: string;
  cost: number;
  attributes: string[];
  description: string;
  components: string[];
  created: boolean;
}

export type Cart = Record<string, number>;
export type Items = Record<string, Item>;
