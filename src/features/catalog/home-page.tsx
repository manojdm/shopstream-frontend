'use client';

import { Armchair, Briefcase, Coffee, Footprints, Headphones, Plane } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { AsyncSection } from '@/components/layout/async-section';
import { Container } from '@/components/layout/container';
import { ProductCard, productGridClass } from '@/features/catalog/product-card';
import { RecentlyViewedRail } from '@/features/discovery/recently-viewed-rail';
import { SearchBox } from '@/features/search/search-box';
import { listProducts } from '@/lib/api/endpoints';

const EXAMPLES = ['wireless listening for commuting', 'gift for someone who runs', 'morning coffee ritual', 'USB hub but smaller'];

const NEEDS = [
  ['Home office', 'something for my home office', 'Desk · lighting · calls', Briefcase],
  ['Commute', 'wireless listening for commuting', 'Audio · power · bags', Headphones],
  ['Running', 'gift for someone who runs', 'Shoes · layers · bottle', Footprints],
  ['Coffee', 'morning coffee ritual', 'Kettle · beans · mug', Coffee],
  ['Cozy night in', 'cozy night in', 'Blanket · socks · light', Armchair],
  ['Travel', 'keep my phone alive on a long trip', 'Power · cables · stand', Plane],
] as const;

const CATEGORY_LABEL = { ELECTRONICS: 'Electronics', APPAREL: 'Apparel', HOME: 'Home' } as const;

export function HomePage() {
  const popular = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => listProducts({ page: 1, pageSize: 10, sort: 'featured' }),
  });
  const counts = new Map(popular.data?.facets.categories.map((entry) => [entry.category, entry.count]) ?? []);

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <section className="hero-band">
        <Container className="flex flex-col gap-4 py-7 md:py-12">
          <p className="inline-flex h-7 w-fit items-center rounded-full bg-brand-soft px-3 text-xs font-medium text-brand">Smart search</p>
          <h1 className="max-w-xl text-[28px] leading-tight font-semibold tracking-[-0.025em] md:text-4xl">Describe it. We&apos;ll find it.</h1>
          <div id="hero-search" className="w-full max-w-2xl">
            <SearchBox size="hero" rotate />
          </div>
          <ul className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <Link
                  href={`/search?q=${encodeURIComponent(example)}`}
                  className="inline-flex h-10 items-center rounded-full border border-border bg-card px-3 text-sm text-foreground no-underline hover:bg-muted"
                >
                  {example}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <Container className="flex flex-col gap-7 md:gap-10">
        <section>
          <h2 className="text-xl font-semibold">Shop by need</h2>
          <ul className="mt-4 flex snap-x gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-3 md:overflow-visible xl:grid-cols-6">
            {NEEDS.map(([label, query, hint, Icon]) => (
              <li key={label} className="w-40 shrink-0 snap-start md:w-auto">
                <Link href={`/search?q=${encodeURIComponent(query)}`} className="flex h-[88px] flex-col justify-center gap-1 rounded-xl border border-border px-3 text-foreground no-underline hover:bg-surface">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-surface text-foreground">
                    <Icon className="size-4" strokeWidth={1.75} />
                  </span>
                  <span className="text-sm font-semibold">{label}</span>
                  <span className="truncate text-xs text-muted-foreground">{hint}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">Browse</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {(['ELECTRONICS', 'APPAREL', 'HOME'] as const).map((category) => (
              <li key={category}>
                <Link
                  href={`/search?category=${category}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm text-foreground no-underline hover:bg-surface"
                >
                  {CATEGORY_LABEL[category]}
                  <span className="tabular-nums text-muted-foreground">{counts.get(category) ?? ''}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">Popular now</h2>
          <div className="mt-4">
            <AsyncSection
              loading={popular.isLoading}
              error={popular.error}
              empty={popular.isSuccess && popular.data.items.length === 0}
              onRetry={() => void popular.refetch()}
              errorTitle="Popular items didn't load"
              emptyTitle="Nothing popular right now"
              emptyBody="Browse a category while the catalog catches up."
              emptyHref="/search?category=ELECTRONICS"
              emptyLabel="Browse electronics"
            >
              <div className={productGridClass}>
                {popular.data?.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </AsyncSection>
          </div>
        </section>
        <RecentlyViewedRail />
      </Container>
    </div>
  );
}
