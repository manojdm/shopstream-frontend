'use client';

import type { Interpretation } from '@shopstream/contracts';
import { X } from 'lucide-react';
import { formatMoney } from '@/lib/format';

export interface SearchFiltersState {
  category: 'ELECTRONICS' | 'APPAREL' | 'HOME' | null;
  minPrice: number | null;
  maxPrice: number | null;
  interpret: boolean;
}

export function InterpretationChips({
  interpretation,
  onChange,
}: {
  interpretation: Interpretation;
  onChange: (next: SearchFiltersState) => void;
}) {
  const chips = chipsFrom(interpretation);
  if (chips.length === 0 && !interpretation.rewrittenQuery) return null;
  return (
    <div className="flex flex-col gap-2 text-sm">
      {interpretation.rewrittenQuery ? (
        <p className="text-muted-foreground">Showing results for {interpretation.rewrittenQuery}</p>
      ) : null}
      {chips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className="inline-flex h-8 items-center gap-1 rounded-full bg-brand-soft px-3 text-brand"
          onClick={() => onChange(without(interpretation, chip.id))}
        >
          {chip.label}
          <X className="size-3" />
          <span className="sr-only">Remove {chip.label}</span>
        </button>
      ))}
        </div>
      ) : null}
    </div>
  );
}

function chipsFrom(interpretation: Interpretation): Array<{ id: string; label: string }> {
  const chips: Array<{ id: string; label: string }> = [];
  if (interpretation.filters.category) chips.push({ id: 'category', label: labelFor(interpretation.filters.category) });
  if (interpretation.filters.maxPrice !== null) {
    chips.push({ id: 'maxPrice', label: `Under ${formatMoney(Math.round(interpretation.filters.maxPrice * 100), 'USD')}` });
  }
  if (interpretation.filters.minPrice !== null) {
    chips.push({ id: 'minPrice', label: `Over ${formatMoney(Math.round(interpretation.filters.minPrice * 100), 'USD')}` });
  }
  for (const tag of interpretation.boosts.tags) {
    if (sameConcept(interpretation.rewrittenQuery, tag)) continue;
    if (chips.some((chip) => sameConcept(chip.label, tag))) continue;
    chips.push({ id: `tag:${tag}`, label: tag });
  }
  return chips.slice(0, 4);
}

function sameConcept(left: string | null, right: string): boolean {
  if (!left) return false;
  const folded = left.toLowerCase();
  const word = right.toLowerCase();
  const stem = word.endsWith('s') ? word.slice(0, -1) : word;
  return folded.includes(word) || (stem.length >= 3 && folded.includes(stem));
}

function without(interpretation: Interpretation, id: string): SearchFiltersState {
  const next: SearchFiltersState = {
    interpret: false,
    category: interpretation.filters.category,
    minPrice: interpretation.filters.minPrice,
    maxPrice: interpretation.filters.maxPrice,
  };
  if (id === 'category') next.category = null;
  if (id === 'minPrice') next.minPrice = null;
  if (id === 'maxPrice') next.maxPrice = null;
  return next;
}

function labelFor(category: string): string {
  if (category === 'ELECTRONICS') return 'Electronics';
  if (category === 'APPAREL') return 'Apparel';
  return 'Home';
}
