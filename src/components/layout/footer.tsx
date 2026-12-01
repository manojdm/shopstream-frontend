'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useIsClient } from '@/lib/stores/use-persisted';
import { Container } from './container';

const THEMES = [
  ['system', Monitor, 'System'],
  ['light', Sun, 'Light'],
  ['dark', Moon, 'Dark'],
] as const;

export function Footer() {
  const { theme, setTheme } = useTheme();
  const mounted = useIsClient();
  const current = mounted ? (theme ?? 'system') : 'system';

  return (
    <footer className="mt-10 border-t border-border">
      <Container className="flex min-h-14 flex-wrap items-center justify-between gap-3 py-2 text-sm">
        <p className="font-medium text-foreground">ShopStream</p>
        <div className="flex items-center gap-4">
          <Link href="/orders" className="text-foreground no-underline hover:text-brand">
            Find an order
          </Link>
          <div className="inline-flex h-8 w-[92px] shrink-0 items-center rounded-[10px] border border-border p-0.5" role="group" aria-label="Theme">
            {THEMES.map(([option, Icon, label]) => (
              <button
                key={option}
                type="button"
                className={`inline-flex size-7 items-center justify-center rounded-lg ${current === option ? 'bg-foreground text-background' : 'text-muted-foreground'}`}
                aria-label={label}
                aria-pressed={current === option}
                onClick={() => setTheme(option)}
              >
                <Icon className="size-3.5" strokeWidth={1.75} />
              </button>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
