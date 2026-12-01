'use client';

import type { PendingOrder, ProductCard, ToolCallTrace } from '@shopstream/contracts';
import { Plus, Sparkles, SquarePen, X } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { addToCart, draftFromProduct } from '@/features/cart/add-to-cart';
import { Price } from '@/features/catalog/price';
import { ProductArt } from '@/features/catalog/product-art';
import { formatMoney } from '@/lib/format';
import { useUiStore } from '@/lib/stores/ui.store';
import { type ChatTurn, useAssistant } from './use-assistant';

const PROMPTS = [
  'Find a gift for a runner under $60',
  'Set me up for pour-over coffee',
  'What goes with my earbuds?',
  "Where's my order?",
];

export function AssistantPanel() {
  const open = useUiStore((state) => state.assistantOpen);
  const product = useUiStore((state) => state.assistantProduct);
  const assistantQuery = useUiStore((state) => state.assistantQuery);
  const setAssistantOpen = useUiStore((state) => state.setAssistantOpen);
  const chat = useAssistant(open);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [appliedQuery, setAppliedQuery] = useState<string | null>(null);
  if (assistantQuery && assistantQuery !== appliedQuery) {
    setAppliedQuery(assistantQuery);
    chat.setDraft(assistantQuery);
  }
  const prompts = product
    ? [`What goes well with ${product.name}?`, 'Is there a cheaper alternative?', ...PROMPTS.slice(0, 2)]
    : PROMPTS;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [chat.messages, chat.waiting, chat.failure]);

  useEffect(() => {
    if (!open || chat.waiting) return;
    composerRef.current?.focus();
  }, [open, chat.waiting, chat.messages.length]);

  function submit(event: FormEvent) {
    event.preventDefault();
    chat.send(chat.draft);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      chat.send(chat.draft);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setAssistantOpen(next, next ? product : null);
      }}
    >
      <SheetContent
        showCloseButton={false}
        className="flex h-full w-full max-w-none flex-col gap-0 bg-card p-0 data-[side=right]:w-full! sm:data-[side=right]:max-w-[400px]"
      >
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-brand text-brand-foreground">
            <Sparkles className="size-4" strokeWidth={1.75} />
          </span>
          <SheetTitle className="text-sm font-semibold">Shopping assistant</SheetTitle>
          <SheetDescription className="sr-only">Ask for products or help placing an order.</SheetDescription>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="ml-auto"
            aria-label="New chat"
            onClick={chat.newChat}
          >
            <SquarePen />
          </Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Close" onClick={() => setAssistantOpen(false)}>
            <X />
          </Button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4" aria-live="polite">
          {chat.restoring ? <ThreadSkeleton /> : null}
          {!chat.restoring && chat.messages.length === 0 ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm">Hi! Tell me what you need — I&apos;ll find it and can place the order for you.</p>
              <ul className="flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <li key={prompt}>
                    <button
                      type="button"
                      disabled={chat.waiting}
                      className="h-10 rounded-full border border-border bg-card px-3 text-left text-sm hover:bg-surface disabled:opacity-50"
                      onClick={() => chat.send(prompt)}
                    >
                      {prompt}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {chat.messages.map((turn, index) => (
            <Turn
              key={turn.id}
              turn={turn}
              latest={index === chat.messages.length - 1}
              onConfirm={chat.confirm}
                onEdit={() => {
                  chat.setDraft('I want to change this order');
                  composerRef.current?.focus();
                }}
              onClose={() => setAssistantOpen(false)}
            />
          ))}
          {chat.waiting ? (
            <p className="flex items-center gap-1 text-muted-foreground" aria-label="Assistant is typing">
              <Dot />
              <Dot className="[animation-delay:150ms]" />
              <Dot className="[animation-delay:300ms]" />
            </p>
          ) : null}
          {chat.failure ? (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-destructive/40 px-3 py-2">
              <p className="text-sm">Couldn&apos;t reach the assistant</p>
              <Button type="button" variant="outline" size="sm" onClick={chat.retry}>
                Retry
              </Button>
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>
        {product && chat.messages.length > 0 ? (
          <ul className="flex shrink-0 gap-2 overflow-x-auto border-t border-border px-3 py-2">
            {[`What goes well with ${product.name}?`, 'Is there a cheaper alternative?'].map((prompt) => (
              <li key={prompt} className="shrink-0">
                <button
                  type="button"
                  disabled={chat.waiting}
                  className="h-10 rounded-full border border-border bg-card px-3 text-left text-sm hover:bg-surface disabled:opacity-50"
                  onClick={() => chat.send(prompt)}
                >
                  {prompt}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <form onSubmit={submit} className="shrink-0 border-t border-border p-3">
          <div className="flex items-end gap-2">
            <Textarea
              ref={composerRef}
              value={chat.draft}
              onChange={(event) => chat.setDraft(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask for a product or an order"
              aria-label="Message"
              rows={1}
              disabled={chat.waiting}
              className="max-h-32 min-h-11 rounded-[10px] border-border bg-surface py-2.5"
            />
            <Button type="submit" variant="brand" className="h-11" disabled={chat.waiting || chat.draft.trim().length === 0}>
              Send
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Enter to send</p>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Turn({
  turn,
  latest,
  onConfirm,
  onEdit,
  onClose,
}: {
  turn: ChatTurn;
  latest: boolean;
  onConfirm: (pending: PendingOrder) => void;
  onEdit: () => void;
  onClose: () => void;
}) {
  if (turn.role === 'user') {
    return <p className="ml-8 rounded-xl bg-surface px-3 py-2 text-sm">{turn.content}</p>;
  }
  const pending = latest ? turn.pendingOrder : null;
  const placed = latest ? turn.placedOrder : null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
          <Sparkles className="size-3" strokeWidth={1.75} />
        </span>
        <p className="text-sm whitespace-pre-wrap">{turn.content}</p>
      </div>
      {turn.toolCalls && turn.toolCalls.length > 0 ? (
        <ul className="ml-8 flex flex-col gap-1">
          {turn.toolCalls.map((call, index) => (
            <li key={`${call.name}-${index}`}>
              <ToolChip call={call} />
            </li>
          ))}
        </ul>
      ) : null}
      {turn.suggestedProducts && turn.suggestedProducts.length > 0 ? (
        <ul className="flex snap-x gap-2 overflow-x-auto pb-1">
          {turn.suggestedProducts.map((product) => (
            <li key={product.id} className="w-40 shrink-0 snap-start">
              <MiniProduct product={product} onClose={onClose} />
            </li>
          ))}
        </ul>
      ) : null}
      {pending ? <PendingCard order={pending} onConfirm={() => onConfirm(pending)} onEdit={onEdit} /> : null}
      {placed ? <PlacedCard orderNumber={placed.orderNumber} email={turn.orderEmail} /> : null}
    </div>
  );
}

function ToolChip({ call }: { call: ToolCallTrace }) {
  return (
    <details className="rounded-full bg-surface px-2.5 py-1 text-xs text-muted-foreground">
      <summary className="cursor-pointer">{toolLabel(call)}</summary>
      <pre className="mt-1 max-w-full overflow-x-auto whitespace-pre-wrap">{JSON.stringify(call.args, null, 2)}</pre>
    </details>
  );
}

function MiniProduct({ product, onClose }: { product: ProductCard; onClose: () => void }) {
  return (
    <article className="flex flex-col gap-1.5 rounded-xl border border-border p-2">
      <ProductArt product={product} />
      <p className="line-clamp-2 text-sm font-medium">{product.name}</p>
      <Price cents={product.priceCents} currency={product.currency} />
      <div className="flex items-center justify-between">
        <Link
          href={`/products/${product.id}`}
          className="text-xs font-medium text-brand"
          onClick={() => {
            if (window.matchMedia('(max-width: 767px)').matches) onClose();
          }}
        >
          View
        </Link>
        <button
          type="button"
          aria-label={`Add ${product.name} to cart`}
          className="inline-flex size-8 items-center justify-center rounded-full border border-border"
          onClick={() => addToCart(draftFromProduct({ ...product, quantity: 1 }))}
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    </article>
  );
}

function PendingCard({
  order,
  onConfirm,
  onEdit,
}: {
  order: PendingOrder;
  onConfirm: () => void;
  onEdit: () => void;
}) {
  return (
    <section className="rounded-xl border border-border border-t-2 border-t-brand p-3">
      <h3 className="text-sm font-medium">Confirm this order</h3>
      <p className="mt-1 text-xs text-muted-foreground">{order.customerEmail}</p>
      <ul className="mt-2 flex flex-col gap-1 text-sm">
        {order.lines.map((line) => (
          <li key={line.productId} className="flex justify-between gap-2">
            <span>
              {line.quantity} × {line.name}
            </span>
            <span className="tabular-nums">{formatMoney(Math.round(line.unitPrice * 100), order.currency)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex justify-between text-sm font-semibold">
        <span>Subtotal</span>
        <span className="tabular-nums">{formatMoney(Math.round(order.subtotal * 100), order.currency)}</span>
      </p>
      <div className="mt-3 flex gap-2">
        <Button type="button" className="h-10 flex-1" onClick={onConfirm}>
          Confirm order
        </Button>
        <Button type="button" variant="outline" className="h-10" onClick={onEdit}>
          Edit
        </Button>
      </div>
    </section>
  );
}

function PlacedCard({ orderNumber, email }: { orderNumber: string; email?: string }) {
  const href = email ? `/orders/${orderNumber}?email=${encodeURIComponent(email)}` : `/orders/${orderNumber}`;
  return (
    <section className="rounded-xl border border-border bg-brand-soft p-3">
      <p className="text-sm">Order placed</p>
      <Link href={href} className="font-mono text-sm font-medium text-brand">
        {orderNumber}
      </Link>
    </section>
  );
}

function ThreadSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="ml-8 h-10 animate-pulse rounded-xl bg-surface" />
      <div className="h-16 animate-pulse rounded-xl bg-surface" />
      <div className="h-10 w-2/3 animate-pulse rounded-xl bg-surface" />
    </div>
  );
}

function Dot({ className }: { className?: string }) {
  return <span className={`size-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none ${className ?? ''}`} />;
}

function toolLabel(call: ToolCallTrace): string {
  if (call.name === 'searchProducts' && typeof call.args.query === 'string') return `Searched “${call.args.query}”`;
  if (call.name === 'getProduct' || call.name === 'getRelated') return 'Checked stock';
  if (call.name === 'prepareOrder') return 'Prepared an order';
  if (call.name === 'placeOrder') return 'Placed the order';
  if (call.name === 'getOrder') return 'Looked up an order';
  if (call.name === 'listMyOrders') return 'Listed orders';
  return call.name;
}
