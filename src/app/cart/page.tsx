import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { CartContents } from '@/features/cart/cart-contents';

export const metadata: Metadata = {
  title: 'Cart',
  description: 'Review the items in your ShopStream cart before checkout.',
};

export default function CartPage() {
  return (
    <Container className="max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-medium">Cart</h1>
      <CartContents />
    </Container>
  );
}
