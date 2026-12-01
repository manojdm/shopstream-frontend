'use client';

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Price } from '@/features/catalog/price';
import { QuantityStepper } from '@/features/catalog/quantity-stepper';
import { useCartStore } from './cart.store';
import type { CartLine } from './cart-lines';

export function CartLineRow({ line }: { line: CartLine }) {
  const setQty = useCartStore((state) => state.setQty);
  const remove = useCartStore((state) => state.remove);
  const add = useCartStore((state) => state.add);

  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-4">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{line.name}</p>
        <Price cents={line.unitPriceCents} currency={line.currency} className="text-sm text-muted-foreground" />
      </div>
      <QuantityStepper value={line.quantity} max={99} onChange={(quantity) => setQty(line.productId, quantity)} />
      <Button
        type="button"
        variant="ghost"
        className="h-11"
        onClick={() => {
          const removed = remove(line.productId);
          if (!removed) return;
          toast(`Removed ${removed.name}`, {
            action: { label: 'Undo', onClick: () => add(removed) },
          });
        }}
      >
        Remove
      </Button>
    </div>
  );
}
