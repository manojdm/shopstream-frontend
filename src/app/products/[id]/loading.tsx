import { Container } from '@/components/layout/container';
import { ProductGridSkeleton } from '@/components/layout/skeletons';

export default function Loading() {
  return (
    <Container className="py-8">
      <ProductGridSkeleton />
    </Container>
  );
}
