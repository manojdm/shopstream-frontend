'use client';

import type { Category } from '@shopstream/contracts';
import { X } from 'lucide-react';

export function AppliedFilters({
  category,
  minPrice,
  maxPrice,
  inStock,
  onCategory,
  onPrice,
  onInStock,
  onClear,
}: {
  category: Category | null;
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  onCategory: (category: Category | null) => void;
  onPrice: (min: number | null, max: number | null) => void;
  onInStock: (value: boolean) => void;
  onClear: () => void;
}) {
  const chips: Array<{ id: string; label: string; clear: () => void }> = [];
  if (category) chips.push({ id: 'category', label: category.toLowerCase(), clear: () => onCategory(null) });
  if (minPrice !== null) chips.push({ id: 'min', label: `From $${minPrice}`, clear: () => onPrice(null, maxPrice) });
  if (maxPrice !== null) chips.push({ id: 'max', label: `Up to $${maxPrice}`, clear: () => onPrice(minPrice, null) });
  if (inStock) chips.push({ id: 'stock', label: 'In stock', clear: () => onInStock(false) });
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button key={chip.id} type="button" className="inline-flex h-8 items-center gap-1 rounded-full border border-border px-3 text-sm" onClick={chip.clear}>
          {chip.label}
          <X className="size-3" />
          <span className="sr-only">Remove {chip.label}</span>
        </button>
      ))}
      <button type="button" className="h-8 px-2 text-sm text-brand" onClick={onClear}>
        Clear all
      </button>
    </div>
  );
}
