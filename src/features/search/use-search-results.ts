'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { SearchResult } from '@shopstream/contracts';
import { useMemo } from 'react';
import { listProducts, searchSemantic } from '@/lib/api/endpoints';
import type { useSearchParams } from './use-search-params';

type Params = ReturnType<typeof useSearchParams>['params'];

export function useSearchResults(params: Params, limit: number) {
  const body = {
    query: params.q,
    limit,
    mode: 'HYBRID' as const,
    interpret: params.interpret,
    filters: {
      category: params.category ?? undefined,
      minPrice: params.minPrice ?? undefined,
      maxPrice: params.maxPrice ?? undefined,
      inStockOnly: params.inStock,
    },
  };
  const browsing = params.q.length === 0;
  const browseActive = browsing && Boolean(params.category || params.minPrice || params.maxPrice || params.inStock);
  const search = useQuery({
    queryKey: ['search', body],
    queryFn: () => searchSemantic(body),
    enabled: params.q.length > 0,
    placeholderData: keepPreviousData,
  });
  const browse = useQuery({
    queryKey: ['products', params.category, params.minPrice, params.maxPrice, params.inStock, params.sort],
    queryFn: () =>
      listProducts({
        category: params.category ?? undefined,
        minPrice: params.minPrice ?? undefined,
        maxPrice: params.maxPrice ?? undefined,
        inStock: params.inStock || undefined,
        sort: params.sort === 'best' ? 'relevance' : params.sort,
        page: 1,
        pageSize: 24,
      }),
    enabled: browseActive,
  });
  const facets = useQuery({
    queryKey: ['facets'],
    queryFn: () => listProducts({ page: 1, pageSize: 1 }),
  });
  const results = useMemo(() => sortResults(search.data?.results ?? [], params.sort), [search.data, params.sort]);
  const cards = browsing ? (browse.data?.items ?? []) : results.map((result) => result.product);
  const error = search.error ?? browse.error;
  const loading = (params.q.length > 0 && search.isLoading) || (browseActive && browse.isLoading);

  return { search, browse, facets, results, browsing, browseActive, cards, error, loading };
}

function sortResults(results: SearchResult[], sort: 'best' | 'price_asc' | 'price_desc'): SearchResult[] {
  if (sort === 'best') return results;
  return [...results].sort((left, right) =>
    sort === 'price_asc' ? left.product.priceCents - right.product.priceCents : right.product.priceCents - left.product.priceCents,
  );
}
