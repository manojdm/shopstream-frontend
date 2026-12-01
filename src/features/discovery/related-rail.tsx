'use client';

import type { RelatedItem } from '@shopstream/contracts';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ProductCard, productRailItemClass } from '@/features/catalog/product-card';
import { relatedItemToCard } from '@/lib/catalog-view';

export function RelatedRail({ title, items }: { title: string; items: RelatedItem[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  if (items.length === 0) return null;

  function scrollBy(direction: number) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.current?.scrollBy({ left: direction * 240, behavior: reduce ? 'auto' : 'smooth' });
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-medium">{title}</h2>
        <div className="hidden gap-2 md:flex">
          <Button type="button" variant="outline" size="icon" className="size-11" aria-label="Scroll similar items left" onClick={() => scrollBy(-1)}>
            <ChevronLeft />
          </Button>
          <Button type="button" variant="outline" size="icon" className="size-11" aria-label="Scroll similar items right" onClick={() => scrollBy(1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div ref={scroller} className="flex snap-x gap-4 overflow-x-auto pb-2">
        {items.map((item) => (
          <div key={item.productId} className={productRailItemClass}>
            <ProductCard product={relatedItemToCard(item)} why={item.reason} />
          </div>
        ))}
      </div>
    </section>
  );
}
