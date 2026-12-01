import { create } from 'zustand';

interface AssistantProduct {
  id: string;
  name: string;
}

interface UiState {
  cartOpen: boolean;
  assistantOpen: boolean;
  assistantProduct: AssistantProduct | null;
  assistantQuery: string | null;
  setCartOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean, product?: AssistantProduct | null) => void;
  setAssistantQuery: (query: string) => void;
  clearAssistantQuery: () => void;
}

export const useUiStore = create<UiState>()((set) => ({
  cartOpen: false,
  assistantOpen: false,
  assistantProduct: null,
  assistantQuery: null,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setAssistantOpen: (assistantOpen, product = null) =>
    set({ assistantOpen, assistantProduct: product, assistantQuery: null }),
  setAssistantQuery: (assistantQuery) =>
    set({ assistantQuery, assistantOpen: true, assistantProduct: null }),
  clearAssistantQuery: () => set({ assistantQuery: null }),
}));
