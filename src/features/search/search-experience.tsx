'use client';

import type { Interpretation, SearchResult } from '@shopstream/contracts';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { EmptyState } from '@/components/layout/empty-state';
import { ErrorState } from '@/components/layout/error-state';
import { ProductGridSkeleton } from '@/components/layout/skeletons';
import { ProductCard, productGridClass } from '@/features/catalog/product-card';
import { ApiError } from '@/lib/api/client';
import { shopperMessage } from '@/lib/api/error-messages';
import { useRecentSearchesStore } from '@/lib/stores/recent-searches.store';
import { AppliedFilters } from './applied-filters';
import { EmptyResults } from './empty-results';
import { FilterPanel } from './filter-panel';
import { InterpretationChips } from './interpretation-chips';
import { SearchFiltersProvider, type SearchFiltersValue } from './search-filters';
import { SearchModeBadge } from './search-mode-badge';
import { useSearchParams } from './use-search-params';
import { useSearchResults } from './use-search-results';

const SORTS = [
  ['best', 'Best match'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
] as const;

export function SearchExperience() {
  const { params, setParams, limit, showMore, clearFilters } = useSearchParams();
  const { search, browse, facets, results, browsing, browseActive, cards, error, loading } = useSearchResults(params, limit);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const remember = useRecentSearchesStore((state) => state.remember);

  useEffect(() => {
    if (params.q) remember(params.q);
  }, [params.q, remember]);

  const filters = useMemo<SearchFiltersValue>(
    () => ({
      category: params.category,
      minPrice: params.minPrice,
      maxPrice: params.maxPrice,
      inStock: params.inStock,
      counts: facets.data?.facets.categories ?? [],
      onCategory: (category) => void setParams({ category }),
      onPrice: (minPrice, maxPrice) => void setParams({ minPrice, maxPrice }),
      onInStock: (inStock) => void setParams({ inStock }),
      onClear: clearFilters,
    }),
    [params.category, params.minPrice, params.maxPrice, params.inStock, facets.data, setParams, clearFilters],
  );

  return (
    <SearchFiltersProvider value={filters}>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <FilterPanel />
        </aside>
        <div className="flex flex-col gap-4">
          <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 bg-background/95 py-2 backdrop-blur">
            <p className="text-sm" aria-live="polite">
              {params.q.length > 0 && search.data ? (
                <>
                  {search.data.results.length} results for <strong>{params.q}</strong>
                </>
              ) : (
                'Describe a need, or browse a category.'
              )}
            </p>
            <div className="flex items-center gap-2">
              {search.data ? <SearchModeBadge mode={search.data.searchMode} reason={search.data.fallbackReason} /> : null}
              <Select
                value={params.sort}
                onValueChange={(value) => {
                  if (value === 'best' || value === 'price_asc' || value === 'price_desc') void setParams({ sort: value });
                }}
              >
                <SelectTrigger className="h-10" aria-label="Sort">
                  <SelectValue>{SORTS.find(([value]) => value === params.sort)?.[1] ?? 'Best match'}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {SORTS.map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" variant="outline" className="h-11 lg:hidden" onClick={() => setFiltersOpen(true)}>
                Filters
              </Button>
            </div>
          </div>
          {search.data?.interpretation && params.interpret ? (
            <InterpretationChips
              interpretation={search.data.interpretation}
              onChange={(next) =>
                void setParams({
                  interpret: next.interpret,
                  category: next.category,
                  minPrice: next.minPrice,
                  maxPrice: next.maxPrice,
                })
              }
            />
          ) : null}
          <AppliedFilters
            category={params.category}
            minPrice={params.minPrice}
            maxPrice={params.maxPrice}
            inStock={params.inStock}
            onCategory={(category) => void setParams({ category })}
            onPrice={(minPrice, maxPrice) => void setParams({ minPrice, maxPrice })}
            onInStock={(inStock) => void setParams({ inStock })}
            onClear={clearFilters}
          />
          {loading ? <ProductGridSkeleton /> : null}
          {error ? (
            <ErrorState
              title="Search didn't load"
              body={error instanceof ApiError ? shopperMessage(error.code) : shopperMessage(undefined)}
              onRetry={() => {
                void search.refetch();
                void browse.refetch();
              }}
            />
          ) : null}
          {!loading && !error && params.q.length > 0 && results.length === 0 ? <EmptyResults query={params.q} /> : null}
          {!loading && !error && browseActive && browse.isSuccess && cards.length === 0 ? (
            <EmptyState
              title="No products match these filters"
              body="Clear them to see the rest of the catalog."
              actionHref="/search"
              actionLabel="Clear filters"
            />
          ) : null}
          {!loading && !error && cards.length > 0 ? (
            <div className={`${productGridClass} ${search.isFetching || browse.isFetching ? 'opacity-70' : ''}`}>
              {browsing
                ? cards.map((product) => <ProductCard key={product.id} product={product} />)
                : results.map((result) => (
                    <ProductCard
                      key={result.productId}
                      product={result.product}
                      why={whyLine(result, search.data?.interpretation ?? null)}
                    />
                  ))}
            </div>
          ) : null}
          {params.q.length > 0 && results.length >= limit && limit < 50 ? (
            <Button type="button" variant="outline" className="h-11 self-center" onClick={showMore}>
              Show more
            </Button>
          ) : null}
        </div>
        <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-auto">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-4">
              <FilterPanel />
              <Button type="button" className="mt-4 h-11 w-full" onClick={() => setFiltersOpen(false)}>
                Show {browsing ? (browse.data?.total ?? cards.length) : results.length} results
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </SearchFiltersProvider>
  );
}

function whyLine(result: SearchResult, interpretation: Interpretation | null): string | null {
  const terms = (result.match.keyword?.matchedTerms ?? []).slice(0, 3);
  if (terms.length > 0) return `Matches: ${terms.join(' · ')}`;
  const tag = interpretation?.boosts.tags.find((entry) => result.product.tags.includes(entry));
  if (tag) return `Matches: ${tag}`;
  const category = interpretation?.boosts.categories.find((entry) => entry === result.product.category);
  return category ? `Matches: ${category.toLowerCase()}` : null;
}