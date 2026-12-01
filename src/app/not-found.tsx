import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { EmptyState } from '@/components/layout/empty-state';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'That ShopStream page does not exist.',
};

export default function NotFound() {
  return (
    <Container className="py-16">
      <EmptyState title="We can't find that page" body="Head home and search for what you need." actionHref="/" actionLabel="Back home" />
    </Container>
  );
}
