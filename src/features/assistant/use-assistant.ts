'use client';

import type {
  ChatAction,
  ChatHistory,
  ChatResponse,
  OrderSummary,
  PendingOrder,
  ProductCard,
  ToolCallTrace,
} from '@shopstream/contracts';
import { useQuery } from '@tanstack/react-query';
import { useState, useSyncExternalStore } from 'react';
import { ApiError } from '@/lib/api/client';
import { getChatSession, sendChat } from '@/lib/api/endpoints';
import { useCustomerStore } from '@/lib/stores/customer.store';

const SESSION_KEY = 'shopstream.assistant.session';
const listeners = new Set<() => void>();
const freshSessionIds = new Set<string>();
let currentSessionId = '';

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCallTrace[];
  suggestedProducts?: ProductCard[];
  pendingOrder?: PendingOrder | null;
  placedOrder?: OrderSummary | null;
  orderEmail?: string;
}

interface FailedSend {
  message: string;
  action: ChatAction | null;
}

export function useAssistant(open: boolean) {
  const remembered = useCustomerStore((state) => state.email);
  const sessionId = useSessionId();
  const history = useQuery({
    queryKey: ['assistant-session', sessionId],
    queryFn: () => loadHistory(sessionId),
    enabled: open && sessionId.length > 0 && !freshSessionIds.has(sessionId),
    retry: false,
  });
  const [local, setLocal] = useState<ChatTurn[] | null>(null);
  const [draft, setDraft] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [failure, setFailure] = useState<FailedSend | null>(null);
  const messages = local ?? (history.data ? mapHistory(history.data) : []);
  const restoring = history.isLoading;

  async function deliver(message: string, action: ChatAction | null, showUser: boolean): Promise<void> {
    if (!sessionId || waiting) return;
    const text = message.trim();
    if (!text && !action) return;
    setFailure(null);
    const base = local ?? (history.data ? mapHistory(history.data) : []);
    if (showUser && text) {
      setLocal([...base, { id: crypto.randomUUID(), role: 'user', content: text }]);
      setDraft('');
    }
    if (showUser && !text && action?.type === 'CONFIRM_ORDER') {
      setLocal([...base, { id: crypto.randomUUID(), role: 'user', content: 'Confirm order' }]);
    }
    setWaiting(true);
    try {
      const email = optionalEmail(remembered);
      const response = await sendChat({
        sessionId,
        message: text,
        ...(email ? { customerEmail: email } : {}),
        action,
      });
      setLocal((current) => [...(current ?? base), assistantTurn(response, current ?? base, email)]);
    } catch {
      setFailure({ message: text, action });
    } finally {
      setWaiting(false);
    }
  }

  function send(text: string): void {
    void deliver(text, null, true);
  }

  function confirm(pending: PendingOrder): void {
    void deliver('', { type: 'CONFIRM_ORDER', pendingOrderId: pending.id }, true);
  }

  function retry(): void {
    if (history.isError) {
      void history.refetch();
      return;
    }
    if (!failure) return;
    void deliver(failure.message, failure.action, false);
  }

  function newChat(): void {
    const id = crypto.randomUUID();
    freshSessionIds.add(id);
    replaceSession(id);
    setLocal([]);
    setDraft('');
    setFailure(null);
  }

  return {
    messages,
    draft,
    setDraft,
    waiting,
    restoring,
    failure: failure !== null || history.isError,
    send,
    confirm,
    retry,
    newChat,
  };
}

function mapHistory(history: ChatHistory): ChatTurn[] {
  return history.messages.map((message) => ({
    id: `${message.at}-${message.role}-${message.content.slice(0, 12)}`,
    role: message.role,
    content: message.content,
    pendingOrder: message.role === 'assistant' ? history.pendingOrder : null,
  }));
}

function assistantTurn(response: ChatResponse, previous: ChatTurn[], fallbackEmail: string | undefined): ChatTurn {
  const prior = [...previous].reverse().find((turn) => turn.pendingOrder);
  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: response.reply,
    toolCalls: response.toolCalls,
    suggestedProducts: response.suggestedProducts,
    pendingOrder: response.pendingOrder,
    placedOrder: response.placedOrder,
    orderEmail: response.pendingOrder?.customerEmail ?? prior?.pendingOrder?.customerEmail ?? fallbackEmail,
  };
}

async function loadHistory(sessionId: string): Promise<ChatHistory> {
  try {
    return await getChatSession(sessionId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { sessionId, messages: [], pendingOrder: null };
    }
    throw error;
  }
}

function optionalEmail(value: string): string | undefined {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return undefined;
  return email;
}

function useSessionId(): string {
  return useSyncExternalStore(subscribeSession, sessionSnapshot, () => '');
}

function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function sessionSnapshot(): string {
  if (currentSessionId) return currentSessionId;
  currentSessionId = readSessionId();
  return currentSessionId;
}

function replaceSession(id: string): void {
  currentSessionId = id;
  window.localStorage.setItem(SESSION_KEY, id);
  for (const listener of listeners) listener();
}

function readSessionId(): string {
  const existing = window.localStorage.getItem(SESSION_KEY);
  if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(existing)) {
    return existing;
  }
  const created = crypto.randomUUID();
  window.localStorage.setItem(SESSION_KEY, created);
  return created;
}
