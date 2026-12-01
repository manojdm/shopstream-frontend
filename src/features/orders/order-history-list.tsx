'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { AsyncSection } from '@/components/layout/async-section';
import { EmptyState } from '@/components/layout/empty-state';
import { OrderListSkeleton } from '@/components/layout/skeletons';
import { listOrders } from '@/lib/api/endpoints';
import { dollarsToCents } from '@/lib/catalog-view';
import { formatMoney, formatWhen } from '@/lib/format';
import { useCustomerStore } from '@/lib/stores/customer.store';
import { usePersistedHydrated } from '@/lib/stores/use-persisted';

export function OrderHistoryList() {
  const email = useCustomerStore((state) => state.email);
  const ready = usePersistedHydrated(useCustomerStore);
  const orders = useQuery({
    queryKey: ['orders', email],
    queryFn: () => listOrders({ customerEmail: email, page: 1, pageSize: 20 }),
    enabled: email.length > 0,
  });
  if (!ready) return <OrderListSkeleton />;
  if (!email) {
    return <EmptyState title="No email saved yet" body="Place an order or find one, and we'll list it here." actionHref="/" actionLabel="Start shopping" />;
  }
  return (
    <AsyncSection
      loading={orders.isLoading}
      error={orders.error}
      empty={orders.isSuccess && orders.data.items.length === 0}
      onRetry={() => void orders.refetch()}
      errorTitle="Orders didn't load"
      emptyTitle="No orders yet"
      emptyBody="When you place an order with this email, it will show up here."
      emptyHref="/"
      emptyLabel="Start shopping"
      skeleton={<OrderListSkeleton />}
    >
    <ul className="flex flex-col gap-3">
      {(orders.data?.items ?? []).map((order) => (
        <li key={order.id}>
          <Link href={`/orders/${order.orderNumber}?email=${encodeURIComponent(email)}`} className="block rounded-xl border border-border p-4 hover:bg-muted">
            <span className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm">{order.orderNumber}</span>
              <span className="rounded-full border border-border px-2 py-0.5 text-xs">{order.status === 'PLACED' ? 'Placed' : 'Cancelled'}</span>
            </span>
            <span className="mt-2 block text-sm text-muted-foreground">{formatWhen(order.placedAt)}</span>
            <span className="mt-1 block text-sm">{order.lineNames.join(', ')}</span>
            <span className="mt-2 block text-sm tabular-nums">{formatMoney(dollarsToCents(order.subtotal), order.currency.trim() || 'USD')}</span>
          </Link>
        </li>
      ))}
    </ul>
    </AsyncSection>
  );
}
