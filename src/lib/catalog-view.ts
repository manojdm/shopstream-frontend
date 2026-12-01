import type { RelatedItem } from '@shopstream/contracts';

/** Dollar amounts on the wire become integer cents at the UI edge. */
export function dollarsToCents(amount: number): number {
  return Math.round(amount * 100);
}

export type CatalogCard = {
  id: string;
  name: string;
  shortDescription: string;
  priceCents: number;
  currency: string;
  stockLevel: number;
  status: string;
  imageUrl: string | null;
  tags: string[];
  category: string;
};

export function relatedItemToCard(item: RelatedItem): CatalogCard {
  return {
    id: item.productId,
    name: item.name,
    shortDescription: item.shortDescription,
    priceCents: dollarsToCents(item.price),
    currency: item.currency.trim() || 'USD',
    stockLevel: item.stockLevel,
    status: item.stockLevel > 0 ? 'ACTIVE' : 'OUT_OF_STOCK',
    imageUrl: item.imageUrl,
    tags: [],
    category: item.category,
  };
}
