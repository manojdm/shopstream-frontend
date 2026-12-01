'use client';

import type { Category } from '@shopstream/contracts';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useSearchFilters } from './search-filters';

const CATEGORIES: Category[] = ['ELECTRONICS', 'APPAREL', 'HOME'];

export function FilterPanel() {
  const { category, minPrice, maxPrice, inStock, counts, onCategory, onPrice, onInStock, onClear } = useSearchFilters();
  const min = minPrice ?? 0;
  const max = maxPrice ?? 200;
  const active = category !== null || minPrice !== null || maxPrice !== null || inStock;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-sm font-medium">Category</h2>
        <ul className="mt-2 flex flex-col gap-1">
          {CATEGORIES.map((item) => {
            const count = counts.find((entry) => entry.category === item)?.count;
            return (
              <li key={item}>
                <button
                  type="button"
                  aria-pressed={category === item}
                  className={`flex h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm ${category === item ? 'bg-brand-soft text-brand' : 'hover:bg-muted'}`}
                  onClick={() => onCategory(category === item ? null : item)}
                >
                  <span className="flex items-center gap-2">
                    <span className={`inline-flex size-4 items-center justify-center rounded-full border ${category === item ? 'border-brand bg-brand text-brand-foreground' : 'border-border'}`}>
                      {category === item ? <Check className="size-3" strokeWidth={2.5} /> : null}
                    </span>
                    {title(item)}
                  </span>
                  {count !== undefined ? <span className="tabular-nums text-muted-foreground">{count}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <h2 className="text-sm font-medium">Price</h2>
        <Slider
          min={0}
          max={200}
          step={1}
          value={[min, max]}
          className="mt-4"
          onValueChange={(value) => {
            const [nextMin, nextMax] = Array.isArray(value) ? value : [min, max];
            onPrice(nextMin <= 0 ? null : nextMin, nextMax >= 200 ? null : nextMax);
          }}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="relative block">
            <span className="sr-only">Minimum price</span>
            <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
            <Input
              inputMode="decimal"
              aria-label="Minimum price"
              className="h-9 bg-card pl-5 text-sm"
              value={minPrice ?? ''}
              onChange={(event) => onPrice(parsePrice(event.target.value), maxPrice)}
            />
          </label>
          <label className="relative block">
            <span className="sr-only">Maximum price</span>
            <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
            <Input
              inputMode="decimal"
              aria-label="Maximum price"
              className="h-9 bg-card pl-5 text-sm"
              value={maxPrice ?? ''}
              onChange={(event) => onPrice(minPrice, parsePrice(event.target.value))}
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-muted-foreground tabular-nums">
          ${min} – ${max === 200 && maxPrice === null ? '200+' : max}
        </p>
      </div>
      <label className="flex h-11 items-center justify-between text-sm">
        In stock only
        <Switch checked={inStock} onCheckedChange={onInStock} />
      </label>
      {active ? (
        <Button type="button" variant="link" className="h-8 self-start px-0" onClick={onClear}>
          Clear all
        </Button>
      ) : null}
    </div>
  );
}

function parsePrice(value: string): number | null {
  if (value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function title(category: Category): string {
  if (category === 'ELECTRONICS') return 'Electronics';
  if (category === 'APPAREL') return 'Apparel';
  return 'Home';
}
