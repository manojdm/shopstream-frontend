'use client';

import type { Product } from '@shopstream/contracts';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { addToCart, draftFromProduct } from '@/features/cart/add-to-cart';
import { useUiStore } from '@/lib/stores/ui.store';
import { Price } from './price';
import { QuantityStepper } from './quantity-stepper';
import { StockIndicator } from './stock-indicator';

export function BuyBox({ product }: { product: Product }) {
  const unavailable = product.status !== 'ACTIVE' || product.stockLevel <= 0;
  const max = Math.min(10, product.stockLevel);
  const [quantity, setQuantity] = useState(1);
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen);

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-24">
      <p className="text-sm text-muted-foreground capitalize">{product.category.toLowerCase()}</p>
      <h1 className="text-[2rem] leading-tight font-medium">{product.name}</h1>
      <Price cents={product.priceCents} currency={product.currency} className="text-2xl" />
      <StockIndicator stockLevel={product.stockLevel} status={product.status} similarHref="#similar" />
      <p className="text-sm text-muted-foreground">{product.shortDescription}</p>
      <QuantityStepper value={quantity} max={Math.max(1, max)} onChange={setQuantity} />
      <Button
        type="button"
        className="h-11"
        disabled={unavailable}
        onClick={() => addToCart(draftFromProduct({ ...product, quantity }))}
      >
        Add to cart
      </Button>
      <button
        type="button"
        className="inline-flex h-8 items-center gap-1.5 self-start text-sm font-medium text-brand"
        onClick={() => setAssistantOpen(true, { id: product.id, name: product.name })}
      >
        <Sparkles className="size-4" strokeWidth={1.75} />
        Ask AI about this
      </button>
    </div>
  );
}
