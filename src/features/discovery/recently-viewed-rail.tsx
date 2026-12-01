'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { AsyncSection } from '@/components/layout/async-section';
import { ProductGridSkeleton } from '@/components/layout/skeletons';
import { ProductCard, productRailItemClass } from '@/features/catalog/product-card';
import { getProduct } from '@/lib/api/endpoints';
import { useRecentlyViewedStore } from '@/lib/stores/recently-viewed.store';

export function RecentlyViewedRail({ excludeId }: { excludeId?: string }) {
  const ids = useRecentlyViewedStore((state) => state.ids);
  const visible = useMemo(() => ids.filter((id) => id !== excludeId), [ids, excludeId]);
  const products = useQuery({
    queryKey: ['recently-viewed', visible],
    queryFn: () => Promise.all(visible.map((id) => getProduct(id))),
    enabled: visible.length > 0,
  });
  if (visible.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-medium">Recently viewed</h2>
      <AsyncSection
        loading={products.isLoading}
        error={products.error}
        empty={products.isSuccess && products.data.length === 0}
        onRetry={() => void products.refetch()}
        errorTitle="Recently viewed items didn't load"
        emptyTitle="Those products are gone"
        emptyBody="The items you looked at are no longer available."
        emptyHref="/search"
        emptyLabel="Search the catalog"
        skeleton={<ProductGridSkeleton count={4} />}
      >
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:gap-4">
          {products.data?.map((product) => (
            <div key={product.id} className={productRailItemClass}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </AsyncSection>
    </section>
  );
}
