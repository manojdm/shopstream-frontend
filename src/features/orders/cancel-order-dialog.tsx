'use client';

import type { Order } from '@shopstream/contracts';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ApiError } from '@/lib/api/client';
import { shopperMessage } from '@/lib/api/error-messages';
import { cancelOrder } from '@/lib/api/endpoints';

export function CancelOrderDialog({ order, email }: { order: Order; email: string }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const client = useQueryClient();
  const router = useRouter();
  if (order.status !== 'PLACED') return null;

  async function confirm() {
    setPending(true);
    setMessage(null);
    try {
      await cancelOrder(order.orderNumber, { customerEmail: email, reason: 'Changed my mind' });
      await client.invalidateQueries({ queryKey: ['order', order.orderNumber] });
      for (const line of order.lines) await client.invalidateQueries({ queryKey: ['product', line.productId] });
      setOpen(false);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof ApiError ? shopperMessage(error.code) : shopperMessage(undefined));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button type="button" variant="outline" className="h-10 border-destructive text-destructive hover:bg-destructive/10" onClick={() => setOpen(true)}>
        Cancel order
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this order?</DialogTitle>
            <DialogDescription>The items go back in stock.</DialogDescription>
          </DialogHeader>
          {message ? <p className="text-sm text-destructive">{message}</p> : null}
          <Button type="button" className="h-11" disabled={pending} onClick={() => void confirm()}>
            {pending ? 'Cancelling…' : 'Cancel order'}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
