'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Input } from '@/components/ui/input';
import { useRecentSearchesStore } from '@/lib/stores/recent-searches.store';
import { cn } from '@/lib/utils';

export function SearchBox({
  initial = '',
  autoFocus = false,
  size = 'compact',
  rotate = false,
  onSearch,
}: {
  initial?: string;
  autoFocus?: boolean;
  size?: 'hero' | 'compact';
  rotate?: boolean;
  onSearch?: (query: string) => void;
}) {
  const router = useRouter();
  const remember = useRecentSearchesStore((state) => state.remember);
  const [value, setValue] = useState(initial);
  const [focused, setFocused] = useState(false);
  const placeholder = useRotatingPlaceholder(rotate && !focused && value.length === 0);

  function submit(event: FormEvent) {
    event.preventDefault();
    const query = value.trim();
    if (!query) return;
    remember(query);
    if (onSearch) onSearch(query);
    else router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <form onSubmit={submit} className="w-full" role="search">
      <label className="relative block">
        <span className="sr-only">Describe what you&apos;re looking for</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
        <Input
          value={value}
          autoFocus={autoFocus}
          onChange={(event) => setValue(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={cn(
            'w-full rounded-[10px] border-transparent bg-card pr-4 pl-12 text-sm shadow-sm focus-visible:border-border',
            size === 'hero' ? 'h-12' : 'h-10',
          )}
        />
      </label>
    </form>
  );
}

const PLACEHOLDERS = [
  'wireless listening for commuting',
  'gift for someone who runs',
  'morning coffee ritual',
  'USB hub but smaller',
];

function useRotatingPlaceholder(active: boolean): string {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % PLACEHOLDERS.length), 3000);
    return () => window.clearInterval(timer);
  }, [active]);
  return PLACEHOLDERS[index] ?? 'Describe what you are looking for';
}
