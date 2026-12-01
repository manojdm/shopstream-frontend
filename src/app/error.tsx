'use client';

import { Container } from '@/components/layout/container';
import { ErrorState } from '@/components/layout/error-state';

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Container className="py-16">
      <ErrorState title="This page didn't load" body="Please try again." onRetry={reset} />
    </Container>
  );
}
