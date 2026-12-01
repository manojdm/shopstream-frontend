'use client';

import type { Order } from '@shopstream/contracts';
import { formatWhen } from '@/lib/format';

export function OrderTimeline({ order }: { order: Order }) {
  return (
    <ol className="flex flex-col gap-3 text-sm">
      <li className="flex items-center gap-3">
        <span className="size-2 rounded-full bg-success" aria-hidden />
        Placed · {formatWhen(order.placedAt)}
      </li>
      {order.status === 'CANCELLED' && order.cancelledAt ? (
        <li className="flex items-center gap-3">
          <span className="size-2 rounded-full bg-muted-foreground" aria-hidden />
          Cancelled · {formatWhen(order.cancelledAt)}
          {order.cancelReason ? ` · ${order.cancelReason}` : ''}
        </li>
      ) : null}
    </ol>
  );
}
