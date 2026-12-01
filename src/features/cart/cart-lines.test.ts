import { describe, expect, it } from 'vitest';
import { addLine, addLines, setLineQty, subtotalCents, type CartDraft } from './cart-lines';

const earbuds: CartDraft = {
  productId: 'PRD-001',
  name: 'Wireless Earbuds Pro',
  unitPriceCents: 7999,
  tags: ['audio'],
  currency: 'USD',
  imageUrl: null,
};

describe('cart lines', () => {
  it('merges a second add into the existing line', () => {
    const once = addLine([], earbuds);
    const twice = addLine(once, { ...earbuds, quantity: 2 });
    expect(twice).toEqual([{ ...earbuds, quantity: 3 }]);
    expect(subtotalCents(twice)).toBe(23997);
  });

  it('adds several products and drops a line when quantity is zero', () => {
    const lines = addLines([], [earbuds, { ...earbuds, productId: 'PRD-007', name: 'Portable Charger 20K', unitPriceCents: 4499 }]);
    expect(setLineQty(lines, 'PRD-001', 0).map((line) => line.productId)).toEqual(['PRD-007']);
  });
});
