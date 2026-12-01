'use client';

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useMediaQuery } from '@/lib/use-media-query';
import { useUiStore } from '@/lib/stores/ui.store';
import { CartContents } from './cart-contents';

export function CartDrawer() {
  const open = useUiStore((state) => state.cartOpen);
  const setOpen = useUiStore((state) => state.setCartOpen);
  const mobile = useMediaQuery('(max-width: 767px)');
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side={mobile ? 'bottom' : 'right'} className={mobile ? 'h-[92vh] w-full overflow-auto' : 'h-full w-full overflow-auto sm:max-w-[420px]'}>
        <SheetHeader>
          <SheetTitle>Cart</SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-6">
          <CartContents />
        </div>
      </SheetContent>
    </Sheet>
  );
}
