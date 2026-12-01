'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Product, StockIssue } from '@shopstream/contracts';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorState } from '@/components/layout/error-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/client';
import { shopperMessage } from '@/lib/api/error-messages';
import { getProduct, placeOrder } from '@/lib/api/endpoints';
import { formatMoney } from '@/lib/format';
import { useCustomerStore } from '@/lib/stores/customer.store';
import { usePersistedHydrated } from '@/lib/stores/use-persisted';
import { subtotalCents } from './cart-lines';
import { useCartStore } from './cart.store';

const FormSchema = z.object({
  email: z.email({ error: 'Enter a valid email address.' }),
});

export function CheckoutForm() {
  const cartReady = usePersistedHydrated(useCartStore);
  const customerReady = usePersistedHydrated(useCustomerStore);
  const lines = useCartStore((state) => state.lines);
  if (!cartReady || !customerReady) return <p className="text-sm text-muted-foreground">Loading your cart…</p>;
  if (lines.length === 0) return <p className="text-sm text-muted-foreground">Your cart is empty.</p>;
  return <CheckoutFields />;
}

function CheckoutFields() {
  const router = useRouter();
  const client = useQueryClient();
  const lines = useCartStore((state) => state.lines);
  const setQty = useCartStore((state) => state.setQty);
  const setPrice = useCartStore((state) => state.setPrice);
  const clear = useCartStore((state) => state.clear);
  const remembered = useCustomerStore((state) => state.email);
  const setEmail = useCustomerStore((state) => state.setEmail);
  const signature = lines.map((line) => `${line.productId}:${line.quantity}:${line.unitPriceCents}`).join('|');
  const [attempt, setAttempt] = useState<{ signature: string; key: string } | null>(null);
  const [issues, setIssues] = useState<StockIssue[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const catalog = useQuery({
    queryKey: ['checkout-lines', lines.map((line) => line.productId)],
    queryFn: () => Promise.all(lines.map((line) => getProduct(line.productId))),
    enabled: lines.length > 0,
  });
  const form = useForm<{ email: string }>({
    resolver: zodResolver(FormSchema),
    defaultValues: { email: remembered },
    mode: 'onBlur',
  });
  const notices = useMemo(() => (catalog.data ? compareLines(lines, catalog.data) : []), [lines, catalog.data]);
  const blocked = !catalog.data || notices.some((notice) => notice.kind !== 'ok');
  const currency = lines[0]?.currency ?? 'USD';
  const total = subtotalCents(lines);

  async function onSubmit(values: { email: string }) {
    setPending(true);
    setMessage(null);
    setIssues([]);
    setEmail(values.email);
    const idempotencyKey = attempt?.signature === signature ? attempt.key : crypto.randomUUID();
    if (attempt?.signature !== signature) setAttempt({ signature, key: idempotencyKey });
    try {
      const result = await placeOrder(
        {
          customerEmail: values.email,
          lines: lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
          source: 'WEB',
          expectedSubtotalCents: total,
        },
        idempotencyKey,
      );
      clear();
      await client.invalidateQueries({ queryKey: ['orders', values.email] });
      for (const line of lines) await client.invalidateQueries({ queryKey: ['product', line.productId] });
      router.push(`/orders/${result.order.orderNumber}?email=${encodeURIComponent(values.email)}&placed=1`);
    } catch (error) {
      if (error instanceof ApiError) {
        setMessage(shopperMessage(error.code));
        setIssues(error.lines ?? []);
      } else {
        setMessage(shopperMessage(undefined));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="grid gap-8 lg:grid-cols-[1fr_320px]" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm">
          Email
          <Input
            type="email"
            autoComplete="email"
            className="h-11 bg-card px-3"
            aria-invalid={form.formState.errors.email ? true : undefined}
            {...form.register('email')}
          />
        </label>
        {form.formState.errors.email ? <p className="text-sm text-destructive">{form.formState.errors.email.message}</p> : null}
        <p className="text-sm text-muted-foreground">No account needed — we&apos;ll use this email to find your order.</p>
        {catalog.error ? (
          <ErrorState
            title="We couldn't refresh these items"
            body={catalog.error instanceof ApiError ? shopperMessage(catalog.error.code) : shopperMessage(undefined)}
            onRetry={() => void catalog.refetch()}
          />
        ) : null}
        {message ? <p className="text-sm text-destructive">{message}</p> : null}
        <ul className="flex flex-col gap-3">
          {lines.map((line) => {
            const notice = notices.find((item) => item.productId === line.productId);
            const stock = issues.find((item) => item.productId === line.productId);
            return (
              <li key={line.productId} className="rounded-xl border border-border p-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span>{line.name}</span>
                  <span className="tabular-nums">{formatMoney(line.unitPriceCents * line.quantity, line.currency)}</span>
                </div>
                {notice && notice.kind === 'price' ? (
                  <p className="mt-2">
                    Price updated from {formatMoney(notice.from, line.currency)} to {formatMoney(notice.to, line.currency)}.{' '}
                    <button type="button" className="text-brand" onClick={() => setPrice(line.productId, notice.to)}>
                      Use the new price
                    </button>
                  </p>
                ) : null}
                {notice && notice.kind === 'stock' ? (
                  <p className="mt-2">
                    Only {notice.available} left.{' '}
                    <button type="button" className="text-brand" onClick={() => setQty(line.productId, notice.available)}>
                      Set to {notice.available}
                    </button>
                  </p>
                ) : null}
                {stock ? (
                  <p className="mt-2">
                    Only {stock.available} left.{' '}
                    <button type="button" className="text-brand" onClick={() => setQty(line.productId, stock.available)}>
                      Set to {stock.available}
                    </button>
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
      <aside className="h-fit rounded-xl border border-border p-4 lg:sticky lg:top-24">
        <h2 className="text-sm font-medium">Order summary — {formatMoney(total, currency)}</h2>
        <p className="mt-4 flex justify-between text-sm">
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(total, currency)}</span>
        </p>
        <Button type="submit" className="mt-4 h-11 w-full" disabled={pending || blocked || catalog.isLoading || catalog.isError}>
          {pending ? 'Placing order…' : `Place order · ${formatMoney(total, currency)}`}
        </Button>
      </aside>
    </form>
  );
}

type Notice =
  | { productId: string; kind: 'ok' }
  | { productId: string; kind: 'price'; from: number; to: number }
  | { productId: string; kind: 'stock'; available: number };

function compareLines(
  lines: Array<{ productId: string; unitPriceCents: number; quantity: number }>,
  products: Product[],
): Notice[] {
  return lines.map((line) => {
    const product = products.find((item) => item.id === line.productId);
    if (!product) return { productId: line.productId, kind: 'stock', available: 0 };
    if (product.priceCents !== line.unitPriceCents) {
      return { productId: line.productId, kind: 'price', from: line.unitPriceCents, to: product.priceCents };
    }
    if (product.stockLevel < line.quantity || product.status !== 'ACTIVE') {
      return { productId: line.productId, kind: 'stock', available: product.stockLevel };
    }
    return { productId: line.productId, kind: 'ok' };
  });
}
