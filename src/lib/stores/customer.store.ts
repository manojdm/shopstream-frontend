import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CustomerState {
  email: string;
  setEmail: (email: string) => void;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      email: '',
      setEmail: (email) => set({ email }),
    }),
    { name: 'shopstream-customer' },
  ),
);
