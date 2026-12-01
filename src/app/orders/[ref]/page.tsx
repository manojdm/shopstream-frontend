import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { ErrorState } from '@/components/layout/error-state';
import { OrderDetail } from '@/features/orders/order-detail';
import { OrderLookupForm } from '@/features/orders/order-lookup-form';
import { ApiError } from '@/lib/api/client';
import { shopperMessage } from '@/lib/api/error-messages';
import { getOrder } from '@/lib/api/endpoints';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ ref: string }> }): Promise<Metadata> {
  const { ref } = await params;
  return {
    title: ref,
    description: 'Order details, items, and status for this ShopStream order.',
  };
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ email?: string; placed?: string }>;
}) {
  const { ref } = await params;
  const query = await searchParams;
  if (!query.email) {
    return (
      <Container className="py-8">
        <h1 className="mb-6 text-2xl font-medium">Find an order</h1>
        <OrderLookupForm />
      </Container>
    );
  }
  let order: Awaited<ReturnType<typeof getOrder>> | undefined;
  let problem: string | undefined;
  try {
    order = await getOrder(ref, query.email);
  } catch (error) {
    problem = error instanceof ApiError ? shopperMessage(error.code) : shopperMessage(undefined);
  }
  if (problem || !order) {
    return (
      <Container className="py-8">
        <ErrorState title="Order not found" body={problem ?? shopperMessage(undefined)} />
        <div className="mt-8">
          <OrderLookupForm initialEmail={query.email} />
        </div>
      </Container>
    );
  }
  return (
    <Container className="max-w-3xl py-8">
      <OrderDetail order={order} email={query.email} placed={query.placed === '1'} />
    </Container>
  );
}
