import { toast } from 'sonner';
import { useUiStore } from '@/lib/stores/ui.store';
import { useCartStore } from './cart.store';
import type { CartDraft } from './cart-lines';

let openCartPage: () => void = () => {};

export function registerCartPageOpener(open: () => void): void {
  openCartPage = open;
}

export function addToCart(draft: CartDraft): void {
  useCartStore.getState().add(draft);
  useUiStore.getState().setCartOpen(true);
  toast('Added to cart', {
    action: {
      label: 'View cart',
      onClick: () => openCartPage(),
    },
  });
}

export function addManyToCart(drafts: CartDraft[]): void {
  if (drafts.length === 0) return;
  useCartStore.getState().addMany(drafts);
  useUiStore.getState().setCartOpen(true);
}

export function draftFromProduct(product: {
  id: string;
  name: string;
  priceCents: number;
  tags: string[];
  currency: string;
  imageUrl: string | null;
  quantity?: number;
}): CartDraft {
  return {
    productId: product.id,
    name: product.name,
    unitPriceCents: product.priceCents,
    tags: product.tags,
    currency: product.currency,
    imageUrl: product.imageUrl,
    quantity: product.quantity,
  };
}
