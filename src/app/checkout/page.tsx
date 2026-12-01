import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { CheckoutForm } from '@/features/cart/checkout-form';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Place your ShopStream order with the email we should save it under.',
};

export default function CheckoutPage() {
  return (
    <Container className="py-8">
      <h1 className="mb-6 text-2xl font-medium">Checkout</h1>
      <CheckoutForm />
    </Container>
  );
}
