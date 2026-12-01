'use client';

import type { Category } from '@shopstream/contracts';
import { createContext, useContext, type ReactNode } from 'react';

export type SearchFiltersValue = {
  category: Category | null;
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  counts: Array<{ category: Category; count: number }>;
  onCategory: (category: Category | null) => void;
  onPrice: (min: number | null, max: number | null) => void;
  onInStock: (value: boolean) => void;
  onClear: () => void;
};

const SearchFiltersContext = createContext<SearchFiltersValue | null>(null);

export function SearchFiltersProvider({ value, children }: { value: SearchFiltersValue; children: ReactNode }) {
  return <SearchFiltersContext.Provider value={value}>{children}</SearchFiltersContext.Provider>;
}

export function useSearchFilters(): SearchFiltersValue {
  const value = useContext(SearchFiltersContext);
  if (!value) throw new Error('Search filters are only available on the search page');
  return value;
}
