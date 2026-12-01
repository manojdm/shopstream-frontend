'use client';

import { useQuery } from '@tanstack/react-query';
import { getRelated } from '@/lib/api/endpoints';

export function useRelated(productId: string) {
  return useQuery({
    queryKey: ['related', productId],
    queryFn: () => getRelated(productId),
    enabled: productId.length > 0,
  });
}
