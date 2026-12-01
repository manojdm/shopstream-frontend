import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { EmptyState } from '@/components/layout/empty-state';

export const metadata: Metadata = {
  title: 'Product not found',
  description: 'This ShopStream product is no longer available.',
};

export default function ProductNotFound() {
  return (
    <Container className="py-16">
      <EmptyState title="That product is gone" body="It may have been archived. Try a new search." actionHref="/search" actionLabel="Search the catalog" />
    </Container>
  );
}
