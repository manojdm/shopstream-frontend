import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const LIMIT = 5;

interface RecentSearchesState {
  queries: string[];
  remember: (query: string) => void;
  forget: (query: string) => void;
}

export const useRecentSearchesStore = create<RecentSearchesState>()(
  persist(
    (set, get) => ({
      queries: [],
      remember: (query) => {
        const trimmed = query.trim();
        if (!trimmed) return;
        set({ queries: [trimmed, ...get().queries.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, LIMIT) });
      },
      forget: (query) => set({ queries: get().queries.filter((item) => item !== query) }),
    }),
    { name: 'shopstream-recent-searches' },
  ),
);
