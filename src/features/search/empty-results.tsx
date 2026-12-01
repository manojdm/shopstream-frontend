'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUiStore } from '@/lib/stores/ui.store';

const IDEAS = ['wireless listening for commuting', 'gift for someone who runs', 'morning coffee ritual'];

export function EmptyResults({ query }: { query: string }) {
  const setAssistantQuery = useUiStore((state) => state.setAssistantQuery);
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
      <h2 className="text-xl font-medium">Nothing close to “{query}” yet</h2>
      <p className="mt-2 text-sm text-muted-foreground">Try one of these instead, or ask the assistant.</p>
      <ul className="mt-6 flex flex-col items-center gap-2">
        {IDEAS.map((idea) => (
          <li key={idea}>
            <Link href={`/search?q=${encodeURIComponent(idea)}`} className="inline-flex h-11 items-center text-sm text-brand underline-offset-4 hover:underline">
              {idea}
            </Link>
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" className="mt-6 h-11" onClick={() => setAssistantQuery(query)}>
        Ask the assistant
      </Button>
    </div>
  );
}
