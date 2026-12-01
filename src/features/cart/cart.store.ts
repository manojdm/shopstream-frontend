import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  addLine,
  addLines,
  setLinePrice,
  setLineQty,
  type CartDraft,
  type CartLine,
} from './cart-lines';

interface CartState {
  lines: CartLine[];
  lastAddedId: string | null;
  add: (draft: CartDraft) => void;
  addMany: (drafts: CartDraft[]) => void;
  setQty: (productId: string, quantity: number) => void;
  setPrice: (productId: string, unitPriceCents: number) => void;
  remove: (productId: string) => CartLine | undefined;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      lastAddedId: null,
      add: (draft) => set({ lines: addLine(get().lines, draft), lastAddedId: draft.productId }),
      addMany: (drafts) =>
        set({
          lines: addLines(get().lines, drafts),
          lastAddedId: drafts[drafts.length - 1]?.productId ?? get().lastAddedId,
        }),
      setQty: (productId, quantity) => set({ lines: setLineQty(get().lines, productId, quantity) }),
      setPrice: (productId, unitPriceCents) => set({ lines: setLinePrice(get().lines, productId, unitPriceCents) }),
      remove: (productId) => {
        const removed = get().lines.find((line) => line.productId === productId);
        set({ lines: get().lines.filter((line) => line.productId !== productId) });
        return removed;
      },
      clear: () => set({ lines: [], lastAddedId: null }),
    }),
    { name: 'shopstream-cart', partialize: (state) => ({ lines: state.lines }) },
  ),
);
