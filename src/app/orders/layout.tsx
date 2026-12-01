import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Orders',
  description: 'Find a ShopStream order or review the orders saved for your email.',
};

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
