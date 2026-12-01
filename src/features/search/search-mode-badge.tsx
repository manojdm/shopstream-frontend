'use client';

import type { FallbackReason, ServedMode } from '@shopstream/contracts';
import { Sparkles } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const REASONS: Record<FallbackReason, string> = {
  EMBEDDINGS_NOT_CONFIGURED: 'Smart search is not available right now.',
  EMBEDDING_TIMEOUT: 'Smart search took too long, so these are keyword matches.',
  EMBEDDING_ERROR: 'Smart search hit a problem, so these are keyword matches.',
  CIRCUIT_OPEN: 'Smart search is paused, so these are keyword matches.',
};

export function SearchModeBadge({ mode, reason }: { mode: ServedMode; reason: FallbackReason | null }) {
  if (mode === 'KEYWORD_FALLBACK') {
    return (
      <Tooltip>
        <TooltipTrigger className="inline-flex h-7 items-center rounded-full bg-warning-soft px-2 text-xs text-foreground">
          Keyword match
        </TooltipTrigger>
        <TooltipContent>{reason ? REASONS[reason] : 'Showing keyword matches.'}</TooltipContent>
      </Tooltip>
    );
  }
  if (mode === 'KEYWORD') return <span className="text-xs text-muted-foreground">Keyword</span>;
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-full bg-brand-soft px-2 text-xs text-brand">
      <Sparkles className="size-3" strokeWidth={1.75} />
      Smart search
    </span>
  );
}
