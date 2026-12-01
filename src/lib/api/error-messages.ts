import type { ErrorCode } from '@shopstream/contracts';

const COPY: Record<ErrorCode, string> = {
  VALIDATION_FAILED: 'Check the highlighted fields and try again.',
  PRODUCT_NOT_FOUND: "We couldn't find that product.",
  ORDER_NOT_FOUND: 'No order matches that number and email.',
  SESSION_NOT_FOUND: 'That conversation has expired.',
  INSUFFICIENT_STOCK: "Some items aren't available in that quantity.",
  PRODUCT_UNAVAILABLE: 'One of these items is no longer available.',
  PRICE_CHANGED: 'A price changed before we could place the order.',
  ORDER_NOT_CANCELLABLE: 'This order can no longer be cancelled.',
  IDEMPOTENCY_KEY_REUSED: 'That checkout was already used for a different order.',
  RATE_LIMITED: 'Too many requests. Wait a moment and try again.',
  SEARCH_UNAVAILABLE: 'Search is temporarily unavailable.',
  ASSISTANT_UNAVAILABLE: "The assistant can't be reached right now.",
  UNAUTHORIZED: 'That action is not available.',
  NOT_FOUND: "We couldn't find that page.",
  INTERNAL_ERROR: 'Something went wrong. Please try again.',
};

export function shopperMessage(code: ErrorCode | undefined): string {
  if (!code) return COPY.INTERNAL_ERROR;
  return COPY[code];
}
