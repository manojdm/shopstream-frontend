'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function SearchTrigger({ className }: { className?: string }) {
  return (
    <Link
      href="/search"
      className={cn(
        'hidden h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] bg-surface px-3 text-sm text-muted-foreground no-underline focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-brand md:flex md:max-w-[640px]',
        className,
      )}
    >
      <Search className="size-4 shrink-0" strokeWidth={1.75} />
      <span className="flex-1 truncate text-left">Describe what you&apos;re looking for…</span>
      <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">⌘K</kbd>
    </Link>
  );
}
