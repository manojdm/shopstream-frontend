import { describe, expect, it } from 'vitest';
import { dollarsToCents, relatedItemToCard } from './catalog-view';

describe('catalog view mapping', () => {
  it('rounds a dollar price to cents', () => {
    expect(dollarsToCents(19.99)).toBe(1999);
    expect(dollarsToCents(10)).toBe(1000);
  });

  it('maps a related item onto a catalog card', () => {
    expect(
      relatedItemToCard({
        productId: 'PRD-002',
        name: 'Case',
        price: 12.5,
        currency: 'USD',
        imageUrl: null,
        category: 'ELECTRONICS',
        stockLevel: 0,
        shortDescription: 'A hard case',
        reason: 'Protects the headphones',
        source: 'RULE',
        score: 0.4,
      }).priceCents,
    ).toBe(1250);
  });
});
