'use client';

import { Search, ShoppingBag, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { lineCount } from '@/features/cart/cart-lines';
import { useCartStore } from '@/features/cart/cart.store';
import { SearchTrigger } from '@/features/search/search-trigger';
import { useCapabilities } from '@/lib/use-capabilities';
import { usePersistedHydrated } from '@/lib/stores/use-persisted';
import { useUiStore } from '@/lib/stores/ui.store';
import { Container } from './container';

export function Header() {
  const pathname = usePathname();
  const count = useCartStore((state) => lineCount(state.lines));
  const hydrated = usePersistedHydrated(useCartStore);
  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen);
  const health = useCapabilities();
  const assistant = health.data?.capabilities.assistant === true;
  const shown = hydrated ? count : 0;
  const heroVisible = useHeroVisible(pathname === '/');
  const showSearch = pathname !== '/' || !heroVisible;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <Container className="flex h-14 items-center gap-3">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
          <span className="size-2 shrink-0 rounded-full bg-brand" aria-hidden />
          ShopStream
        </Link>
        {showSearch ? <SearchTrigger /> : <span className="hidden flex-1 md:block" />}
        <nav className="ml-auto flex items-center gap-1">
          <Link href="/orders" className="hidden h-10 items-center px-3 text-sm text-foreground no-underline md:inline-flex">
            Orders
          </Link>
          {assistant ? (
            <Button type="button" variant="brand" className="hidden h-10 lg:inline-flex" onClick={() => setAssistantOpen(true)}>
              <Sparkles strokeWidth={1.75} />
              Ask AI
            </Button>
          ) : null}
          <Link href="/search" className="inline-flex size-11 items-center justify-center rounded-[10px] text-foreground md:hidden" aria-label="Search">
            <Search className="size-5" strokeWidth={1.75} />
          </Link>
          <Button type="button" variant="ghost" className="relative size-11" aria-label={`Cart, ${shown} items`} onClick={() => setCartOpen(true)}>
            <ShoppingBag strokeWidth={1.75} />
            {shown > 0 ? (
              <span className="absolute top-1 right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] text-primary-foreground tabular-nums">
                {shown}
              </span>
            ) : null}
          </Button>
        </nav>
      </Container>
    </header>
  );
}

export function AskAiPill() {
  const pathname = usePathname();
  const health = useCapabilities();
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen);
  if (health.data?.capabilities.assistant !== true) return null;
  const aboveBuyBar = pathname.startsWith('/products/');
  return (
    <Button
      type="button"
      variant="brand"
      className={`fixed right-4 z-30 h-11 rounded-full shadow-overlay lg:hidden ${aboveBuyBar ? 'bottom-20' : 'bottom-4'}`}
      onClick={() => setAssistantOpen(true)}
    >
      <Sparkles strokeWidth={1.75} />
      Ask AI
    </Button>
  );
}

function useHeroVisible(active: boolean): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!active) return;
    const node = document.getElementById('hero-search');
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);
  return active ? visible : false;
}
