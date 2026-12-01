'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AssistantPanel } from '@/features/assistant/assistant-panel';
import { registerCartPageOpener } from '@/features/cart/add-to-cart';
import { CartDrawer } from '@/features/cart/cart-drawer';
import { useHotkeys } from '@/lib/use-hotkeys';
import { useUiStore } from '@/lib/stores/ui.store';
import { DegradedBanner } from './degraded-banner';
import { Footer } from './footer';
import { AskAiPill, Header } from './header';

export function SiteShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  useHotkeys();
  useEffect(() => {
    registerCartPageOpener(() => {
      useUiStore.getState().setCartOpen(false);
      router.push('/cart');
    });
  }, [router]);
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <DegradedBanner />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <AssistantPanel />
      <AskAiPill />
    </>
  );
}
