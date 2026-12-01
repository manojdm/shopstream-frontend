'use client';

import type { Product } from '@shopstream/contracts';
import { useEffect } from 'react';
import { ProductArt } from '@/features/catalog/product-art';
import { BuyBox } from '@/features/catalog/buy-box';
import { StickyBuyBar } from '@/features/catalog/sticky-buy-bar';
import { BundleBuilder } from '@/features/discovery/bundle-builder';
import { RecentlyViewedRail } from '@/features/discovery/recently-viewed-rail';
import { RelatedRail } from '@/features/discovery/related-rail';
import { useRelated } from '@/features/discovery/use-related';
import { useRecentlyViewedStore } from '@/lib/stores/recently-viewed.store';
import { ProductGridSkeleton } from '@/components/layout/skeletons';
import { ErrorState } from '@/components/layout/error-state';
import { shopperMessage } from '@/lib/api/error-messages';
import { ApiError } from '@/lib/api/client';

export function ProductDetail({ product }: { product: Product }) {
  const view = useRecentlyViewedStore((state) => state.view);
  const related = useRelated(product.id);
  const unavailable = product.status !== 'ACTIVE' || product.stockLevel <= 0;
  const similar = related.data?.similar ?? [];
  const complement = related.data?.complement ?? [];

  useEffect(() => {
    let active = true;
    const record = () => {
      if (active) view(product.id);
    };
    if (useRecentlyViewedStore.persist.hasHydrated()) record();
    const unsubscribe = useRecentlyViewedStore.persist.onFinishHydration(record);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [product.id, view]);

  return (
    <div className="flex flex-col gap-12 pb-24">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProductArt product={product} />
        </div>
        <div className="lg:col-span-5" id="main-add-to-cart">
          <BuyBox product={product} />
        </div>
      </div>
      <section className="max-w-3xl">
        <h2 className="text-xl font-medium">Details</h2>
        <p className="mt-3 text-sm leading-7 whitespace-pre-line">{product.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {product.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-border px-3 py-1 text-xs">
              {tag}
            </li>
          ))}
        </ul>
      </section>
      {related.isLoading ? <ProductGridSkeleton count={3} /> : null}
      {related.isError ? (
        <ErrorState
          title="Related items didn't load"
          body={related.error instanceof ApiError ? shopperMessage(related.error.code) : shopperMessage(undefined)}
          onRetry={() => void related.refetch()}
        />
      ) : null}
      {!related.isLoading && !related.isError && unavailable ? (
        <div id="similar">
          <RelatedRail title="Available alternatives" items={similar} />
        </div>
      ) : null}
      {!related.isLoading && !related.isError && !unavailable ? (
        <BundleBuilder product={product} complements={complement} />
      ) : null}
      {!related.isLoading && !related.isError && unavailable ? (
        <BundleBuilder product={product} complements={complement} />
      ) : null}
      {!related.isLoading && !related.isError && !unavailable ? (
        <div id="similar">
          <RelatedRail title="Similar items" items={similar} />
        </div>
      ) : null}
      <RecentlyViewedRail excludeId={product.id} />
      <StickyBuyBar product={product} />
    </div>
  );
}
