'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { addToCart, draftFromProduct } from '@/features/cart/add-to-cart';
import { Price } from './price';
import { ProductArt } from './product-art';

export const productGridClass =
  'grid grid-cols-2 justify-items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6';

/** One grid column, never wider than the 260px art well. */
export const productRailItemClass =
  'w-[calc((100%-12px)/2)] max-w-[260px] shrink-0 snap-start sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-48px)/4)] xl:w-[calc((100%-64px)/5)] 2xl:w-[calc((100%-80px)/6)]';

export function ProductCard({
  product,
  why,
}: {
  product: {
    id: string;
    name: string;
    shortDescription: string;
    priceCents: number;
    currency: string;
    stockLevel: number;
    status: string;
    imageUrl: string | null;
    tags: string[];
    category: string;
  };
  why?: string | null;
}) {
  const unavailable = product.status === 'OUT_OF_STOCK' || product.stockLevel <= 0;
  const low = product.stockLevel > 0 && product.stockLevel <= 5;
  return (
    <article className="group flex w-full max-w-[260px] flex-col gap-2">
      <div className="relative">
        <Link
          href={`/products/${product.id}`}
          className="block overflow-hidden rounded-xl focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <ProductArt product={product} className="transition-transform duration-150 group-hover:scale-[1.02] motion-reduce:transform-none" />
        </Link>
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col gap-1">
          {low ? <Badge variant="warning">Only {product.stockLevel} left</Badge> : null}
          {unavailable ? <Badge variant="secondary">Out of stock</Badge> : null}
        </div>
        <button
          type="button"
          aria-label={`Add ${product.name} to cart`}
          disabled={unavailable}
          className="absolute right-2 bottom-2 inline-flex size-9 items-center justify-center rounded-full bg-card text-foreground shadow-overlay disabled:opacity-40 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
          onClick={() => addToCart(draftFromProduct({ ...product, quantity: 1 }))}
        >
          <Plus className="size-4" strokeWidth={1.75} />
        </button>
      </div>
      <div className="flex flex-col gap-0.5">
        <Link href={`/products/${product.id}`} className="line-clamp-2 text-sm font-medium text-foreground no-underline hover:underline">
          {product.name}
        </Link>
        <p className="line-clamp-1 text-[13px] text-muted-foreground">{product.shortDescription}</p>
        <Price cents={product.priceCents} currency={product.currency} />
        {why && why !== product.shortDescription ? (
          <p className="text-xs text-brand">{why}</p>
        ) : null}
      </div>
    </article>
  );
}
