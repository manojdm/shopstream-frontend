'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUiStore } from '@/lib/stores/ui.store';

export function useHotkeys(): void {
  const router = useRouter();
  const setCartOpen = useUiStore((state) => state.setCartOpen);
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen);

  useEffect(() => {
    let armed = false;
    let timer = 0;

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setCartOpen(false);
        setAssistantOpen(false);
        return;
      }
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (typing) return;
      if (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault();
        router.push('/search');
        return;
      }
      if (event.key.toLowerCase() === 'g' && !event.metaKey && !event.ctrlKey) {
        armed = true;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          armed = false;
        }, 500);
        return;
      }
      if (armed && event.key.toLowerCase() === 'o') {
        armed = false;
        router.push('/orders');
      }
    }

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [router, setAssistantOpen, setCartOpen]);
}
