import type {
  CancelOrderRequest,
  ChatHistory,
  ChatRequest,
  ChatResponse,
  CompareResponse,
  Order,
  OrderListQuery,
  OrderPage,
  PlaceOrderRequest,
  Product,
  ProductListQuery,
  ProductPage,
  RelatedQuery,
  RelatedResponse,
  SemanticSearchRequest,
  SemanticSearchResponse,
  SuggestResponse,
  ComplementGenerateResult,
  HealthReport,
  ReindexResult,
} from '@shopstream/contracts';
import { apiFetch, apiFetchResponse } from './client';

export type { ComplementGenerateResult, HealthReport, ReindexResult };

export interface PlaceOrderResult {
  order: Order;
  replayed: boolean;
}

export function listProducts(query: Partial<ProductListQuery> = {}): Promise<ProductPage> {
  return apiFetch(`/products${queryString(query)}`);
}

export function suggestProducts(q: string): Promise<SuggestResponse> {
  return apiFetch(`/products/suggest${queryString({ q })}`);
}

export function getProduct(id: string): Promise<Product> {
  return apiFetch(`/products/${encodeURIComponent(id)}`);
}

export function getRelated(id: string, query: Partial<RelatedQuery> = {}): Promise<RelatedResponse> {
  return apiFetch(`/products/${encodeURIComponent(id)}/related${queryString(query)}`);
}

export function searchSemantic(body: SemanticSearchRequest): Promise<SemanticSearchResponse> {
  return apiFetch('/search/semantic', { method: 'POST', body: JSON.stringify(body) });
}

export function compareSearch(body: SemanticSearchRequest): Promise<CompareResponse> {
  return apiFetch('/search/compare', { method: 'POST', body: JSON.stringify(body) });
}

export async function placeOrder(
  body: PlaceOrderRequest,
  idempotencyKey?: string,
): Promise<PlaceOrderResult> {
  const response = await apiFetchResponse<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
  });
  return { order: response.data, replayed: response.headers.get('idempotent-replayed') === 'true' };
}

export function getOrder(ref: string, customerEmail?: string): Promise<Order> {
  return apiFetch(`/orders/${encodeURIComponent(ref)}${queryString({ customerEmail })}`);
}

export function listOrders(
  query: Partial<OrderListQuery> & Pick<OrderListQuery, 'customerEmail'>,
): Promise<OrderPage> {
  return apiFetch(`/orders${queryString(query)}`);
}

export function cancelOrder(ref: string, body: CancelOrderRequest): Promise<Order> {
  return apiFetch(`/orders/${encodeURIComponent(ref)}/cancel`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function sendChat(body: ChatRequest): Promise<ChatResponse> {
  return apiFetch('/assistant/chat', { method: 'POST', body: JSON.stringify(body) });
}

export function getChatSession(id: string): Promise<ChatHistory> {
  return apiFetch(`/assistant/sessions/${encodeURIComponent(id)}`);
}

export function reindexCatalog(adminToken: string, full = false): Promise<ReindexResult> {
  return apiFetch('/admin/reindex', {
    method: 'POST',
    body: JSON.stringify({ full }),
    headers: { 'x-admin-token': adminToken },
  });
}

export function generateComplements(adminToken: string): Promise<ComplementGenerateResult> {
  return apiFetch('/admin/complements/generate', {
    method: 'POST',
    body: '{}',
    headers: { 'x-admin-token': adminToken },
  });
}

export function getHealth(): Promise<HealthReport> {
  return apiFetch('/health');
}

function queryString(params: object): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}
