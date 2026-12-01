'use client';

import { useCapabilities } from '@/lib/use-capabilities';
import { Container } from './container';

export function DegradedBanner() {
  const health = useCapabilities();
  if (!health.data || health.data.capabilities.semanticSearch) return null;
  return (
    <div className="border-b border-warning/40 bg-warning/15 text-sm">
      <Container className="py-2">Smart search is temporarily limited — showing keyword matches.</Container>
    </div>
  );
}
