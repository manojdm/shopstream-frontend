'use client';

import type { ReactNode } from 'react';
import { EmptyState } from '@/components/layout/empty-state';
import { ErrorState } from '@/components/layout/error-state';
import { ProductGridSkeleton } from '@/components/layout/skeletons';
import { ApiError } from '@/lib/api/client';
import { shopperMessage } from '@/lib/api/error-messages';

export function AsyncSection({
  loading,
  error,
  empty,
  onRetry,
  errorTitle,
  emptyTitle = 'Nothing here yet',
  emptyBody = 'Try a different search.',
  emptyHref,
  emptyLabel,
  skeleton,
  density = 'page',
  children,
}: {
  loading: boolean;
  error: unknown;
  empty: boolean;
  onRetry?: () => void;
  errorTitle: string;
  emptyTitle?: string;
  emptyBody?: string;
  emptyHref?: string;
  emptyLabel?: string;
  skeleton?: ReactNode;
  density?: 'page' | 'inline';
  children: ReactNode;
}) {
  if (loading) return skeleton ?? <ProductGridSkeleton />;
  if (error) {
    return (
      <ErrorState
        title={errorTitle}
        body={error instanceof ApiError ? shopperMessage(error.code) : shopperMessage(undefined)}
        onRetry={onRetry}
      />
    );
  }
  if (empty) {
    if (density === 'inline') return <p className="text-sm text-muted-foreground">{emptyBody}</p>;
    return <EmptyState title={emptyTitle} body={emptyBody} actionHref={emptyHref} actionLabel={emptyLabel} />;
  }
  return children;
}
