'use client';

import type { RelatedItem } from '@shopstream/contracts';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Price } from '@/features/catalog/price';
import { ProductArt } from '@/features/catalog/product-art';
import { addManyToCart, draftFromProduct } from '@/features/cart/add-to-cart';
import { dollarsToCents } from '@/lib/catalog-view';

export function BundleBuilder({
  product,
  complements,
}: {
  product: {
    id: string;
    name: string;
    priceCents: number;
    currency: string;
    tags: string[];
    imageUrl: string | null;
    category: string;
  };
  complements: RelatedItem[];
}) {
  const picks = complements.slice(0, 2);
  const [selected, setSelected] = useState<string[]>(picks.map((item) => item.productId));
  if (picks.length === 0) return null;
  const chosen = picks.filter((item) => selected.includes(item.productId));
  const total = product.priceCents + chosen.reduce((sum, item) => sum + dollarsToCents(item.price), 0);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-medium">Frequently bought together</h2>
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <BundleCard name={product.name} priceCents={product.priceCents} currency={product.currency} art={product} locked checked />
        {picks.map((item) => (
          <BundleCard
            key={item.productId}
            name={item.name}
            priceCents={dollarsToCents(item.price)}
            currency={item.currency}
            reason={item.reason}
            art={{ id: item.productId, name: item.name, tags: [], category: item.category, imageUrl: item.imageUrl }}
            checked={selected.includes(item.productId)}
            onChange={(next) =>
              setSelected((current) => (next ? [...current, item.productId] : current.filter((id) => id !== item.productId)))
            }
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-sm">
          Total <Price cents={total} currency={product.currency} />
        </p>
        <Button
          type="button"
          className="h-11"
          onClick={() =>
            addManyToCart([
              draftFromProduct({ ...product, quantity: 1 }),
              ...chosen.map((item) =>
                draftFromProduct({
                  id: item.productId,
                  name: item.name,
                  priceCents: dollarsToCents(item.price),
                  tags: [],
                  currency: item.currency,
                  imageUrl: item.imageUrl,
                  quantity: 1,
                }),
              ),
            ])
          }
        >
          Add selected to cart
        </Button>
      </div>
    </section>
  );
}

function BundleCard({
  name,
  priceCents,
  currency,
  reason,
  art,
  checked,
  locked,
  onChange,
}: {
  name: string;
  priceCents: number;
  currency: string;
  reason?: string;
  art: { id: string; name: string; tags: string[]; category: string; imageUrl: string | null };
  checked: boolean;
  locked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className="flex w-full items-center gap-3 rounded-xl border border-border p-3 md:w-64">
      <Checkbox
        aria-label={locked ? `${name}, included` : `Include ${name}`}
        checked={checked}
        disabled={locked}
        onCheckedChange={(next) => onChange?.(next)}
      />
      <div className="w-16 shrink-0">
        <ProductArt product={art} />
      </div>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{name}</span>
        <Price cents={priceCents} currency={currency} className="text-sm" />
        {reason ? <span className="mt-1 block text-xs text-muted-foreground">{reason}</span> : null}
      </span>
    </label>
  );
}
