'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/layout/empty-state';
import { Price } from '@/features/catalog/price';
import { usePersistedHydrated } from '@/lib/stores/use-persisted';
import { useUiStore } from '@/lib/stores/ui.store';
import { CartLineRow } from './cart-line';
import { subtotalCents } from './cart-lines';
import { useCartStore } from './cart.store';
import { CompleteTheSet } from './complete-the-set';

export function CartContents() {
  const ready = usePersistedHydrated(useCartStore);
  const lines = useCartStore((state) => state.lines);
  const lastAddedId = useCartStore((state) => state.lastAddedId);
  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const currency = lines[0]?.currency ?? 'USD';
  if (!ready) {
    return (
      <div className="flex flex-col gap-3" aria-hidden>
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }
  if (lines.length === 0) {
    return <EmptyState title="Your cart is empty" body="Search for something you need and add it here." actionHref="/search" actionLabel="Start searching" />;
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only" aria-live="polite">
        {lastAddedId ? 'Added to cart' : ''}
      </p>
      {lines.map((line) => (
        <div key={line.productId} className={line.productId === lastAddedId ? 'rounded-xl bg-accent/60 px-2' : ''}>
          <CartLineRow line={line} />
        </div>
      ))}
      <CompleteTheSet productId={lastAddedId} />
      <div className="flex items-center justify-between text-sm">
        <span>Subtotal</span>
        <Price cents={subtotalCents(lines)} currency={currency} />
      </div>
      <Button className="h-11" nativeButton={false} render={<Link href="/checkout" />} onClick={() => setCartOpen(false)}>
        Checkout
      </Button>
    </div>
  );
}
