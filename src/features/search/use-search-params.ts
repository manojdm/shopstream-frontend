'use client';

import { parseAsBoolean, parseAsInteger, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs';
import { useCallback, useState } from 'react';

const parsers = {
  q: parseAsString.withDefault(''),
  category: parseAsStringEnum(['ELECTRONICS', 'APPAREL', 'HOME'] as const),
  minPrice: parseAsInteger,
  maxPrice: parseAsInteger,
  inStock: parseAsBoolean.withDefault(false),
  sort: parseAsStringEnum(['best', 'price_asc', 'price_desc'] as const).withDefault('best'),
  interpret: parseAsBoolean.withDefault(true),
};

export function useSearchParams() {
  const [params, setParams] = useQueryStates(parsers);
  const key = filterKey(params);
  const [limits, setLimits] = useState<Record<string, number>>({});
  const limit = limits[key] ?? 12;

  const showMore = useCallback(() => {
    setLimits((current) => ({ ...current, [key]: Math.min(50, (current[key] ?? 12) + 12) }));
  }, [key]);

  const clearFilters = useCallback(() => {
    void setParams({ category: null, minPrice: null, maxPrice: null, inStock: false, interpret: false });
  }, [setParams]);

  return { params, setParams, limit, showMore, clearFilters };
}

function filterKey(params: {
  q: string;
  category: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  interpret: boolean;
}): string {
  return [params.q, params.category ?? '', params.minPrice ?? '', params.maxPrice ?? '', params.inStock, params.interpret].join('|');
}
