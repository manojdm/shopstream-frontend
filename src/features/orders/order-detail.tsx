'use client';

import type { Order } from '@shopstream/contracts';
import { Check, Copy } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ProductArt } from '@/features/catalog/product-art';
import { RelatedRail } from '@/features/discovery/related-rail';
import { useRelated } from '@/features/discovery/use-related';
import { formatMoney, formatWhen } from '@/lib/format';
import { CancelOrderDialog } from './cancel-order-dialog';
import { OrderTimeline } from './order-timeline';

export function OrderDetail({ order, email, placed }: { order: Order; email: string; placed: boolean }) {
  const first = order.lines[0]?.productId ?? '';
  const related = useRelated(first);
  const currency = order.currency.trim() || 'USD';

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      toast('Order number copied');
    } catch (error) {
      console.warn('order number copy failed', error);
      toast('Select the order number to copy it');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {placed ? (
        <p className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm">
          <Check className="size-4 text-success" aria-hidden />
          Order {order.orderNumber} is placed. A copy is saved under {order.customerEmail}.
        </p>
      ) : null}
      <header className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-mono text-lg">{order.orderNumber}</h1>
          <Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Copy order number" onClick={() => void copyNumber()}>
            <Copy />
          </Button>
          <span className={`rounded-full px-2 py-0.5 text-xs ${order.status === 'PLACED' ? 'bg-brand-soft text-brand' : 'bg-muted text-muted-foreground'}`}>
            {order.status === 'PLACED' ? 'Placed' : 'Cancelled'}
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {formatWhen(order.placedAt)} · {formatMoney(order.subtotalCents, currency)} · {order.itemCount}{' '}
          {order.itemCount === 1 ? 'item' : 'items'}
        </p>
      </header>
      <OrderTimeline order={order} />
      <ul className="flex flex-col gap-3">
        {order.lines.map((line) => (
          <li key={line.lineNo} className="flex items-center gap-3 text-sm">
            <div className="size-14 shrink-0 overflow-hidden rounded-lg">
              <ProductArt
                product={{ id: line.productId, name: line.name, tags: [], category: 'HOME', imageUrl: line.imageUrl }}
                className="aspect-square size-14 rounded-lg"
              />
            </div>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 font-medium">{line.name}</span>
              <span className="mt-0.5 block text-muted-foreground">
                {line.quantity} × {formatMoney(line.unitPriceCents, currency)}
              </span>
            </span>
            <span className="tabular-nums">{formatMoney(line.lineTotalCents, currency)}</span>
          </li>
        ))}
      </ul>
      <section className="rounded-xl border border-border bg-card p-4 text-sm">
        <p className="flex justify-between">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatMoney(order.subtotalCents, currency)}</span>
        </p>
        <p className="mt-2 text-xs text-muted-foreground">Taxes and shipping not included</p>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <CancelOrderDialog order={order} email={email} />
        <Button className="h-10" nativeButton={false} render={<Link href="/" />}>
          Continue shopping
        </Button>
      </div>
      <RelatedRail title="You might also like" items={related.data?.complement ?? []} />
    </div>
  );
}
