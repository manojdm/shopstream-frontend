import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Container } from '@/components/layout/container';
import { ProductGridSkeleton } from '@/components/layout/skeletons';
import { SearchExperience } from '@/features/search/search-experience';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search the ShopStream catalog by describing what you need.',
};

export default function SearchPage() {
  return (
    <Container className="py-8">
      <Suspense fallback={<ProductGridSkeleton />}>
        <SearchExperience />
      </Suspense>
    </Container>
  );
}
