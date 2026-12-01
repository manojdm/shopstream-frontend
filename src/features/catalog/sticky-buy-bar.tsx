'use client';

import type { Product } from '@shopstream/contracts';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { addToCart, draftFromProduct } from '@/features/cart/add-to-cart';
import { Price } from './price';

export function StickyBuyBar({ product }: { product: Product }) {
  const [visible, setVisible] = useState(false);
  const unavailable = product.status !== 'ACTIVE' || product.stockLevel <= 0;

  useEffect(() => {
    const target = document.getElementById('main-add-to-cart');
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry?.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3 backdrop-blur lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <Price cents={product.priceCents} currency={product.currency} className="text-lg" />
        <Button type="button" className="h-11" disabled={unavailable} onClick={() => addToCart(draftFromProduct(product))}>
          Add to cart
        </Button>
      </div>
    </div>
  );
}
