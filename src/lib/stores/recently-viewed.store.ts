import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const LIMIT = 10;

interface RecentlyViewedState {
  ids: string[];
  view: (productId: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      ids: [],
      view: (productId) => set({ ids: [productId, ...get().ids.filter((id) => id !== productId)].slice(0, LIMIT) }),
    }),
    { name: 'shopstream-recently-viewed' },
  ),
);
