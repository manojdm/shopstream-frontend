'use client';

import { AsyncSection } from '@/components/layout/async-section';
import { useRelated } from '@/features/discovery/use-related';
import { Button } from '@/components/ui/button';
import { dollarsToCents } from '@/lib/catalog-view';
import { addToCart, draftFromProduct } from './add-to-cart';

export function CompleteTheSet({ productId }: { productId: string | null }) {
  const related = useRelated(productId ?? '');
  const items = (related.data?.complement ?? []).slice(0, 3);
  if (!productId) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-medium">Complete the set</h2>
      <AsyncSection
        loading={related.isLoading}
        error={related.error}
        empty={related.isSuccess && items.length === 0}
        onRetry={() => void related.refetch()}
        errorTitle="Extras didn't load"
        emptyBody="Nothing else pairs with this item. Keep browsing for more."
        density="inline"
        skeleton={<p className="text-sm text-muted-foreground">Looking for items that go with this…</p>}
      >
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0">
              <span className="block truncate">{item.name}</span>
              <span className="text-xs text-muted-foreground">{item.reason}</span>
            </span>
            <Button
              type="button"
              variant="outline"
              className="h-11 shrink-0"
              onClick={() =>
                addToCart(
                  draftFromProduct({
                    id: item.productId,
                    name: item.name,
                    priceCents: dollarsToCents(item.price),
                    tags: [],
                    currency: item.currency,
                    imageUrl: item.imageUrl,
                  }),
                )
              }
            >
              Add
            </Button>
          </li>
        ))}
      </ul>
      </AsyncSection>
    </section>
  );
}
