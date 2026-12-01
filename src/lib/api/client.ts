import { ErrorCode, type ProblemDetails, type StockIssue } from '@shopstream/contracts';

const DEFAULT_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly detail: string;
  readonly lines?: StockIssue[];
  readonly errors?: NonNullable<ProblemDetails['errors']>;

  constructor(input: {
    status: number;
    code?: string;
    detail: string;
    lines?: StockIssue[];
    errors?: ProblemDetails['errors'];
  }) {
    super(input.detail);
    this.name = 'ApiError';
    this.status = input.status;
    this.detail = input.detail;
    this.code = knownCode(input.code);
    if (input.lines) this.lines = input.lines;
    if (input.errors) this.errors = input.errors;
  }
}

type ApiInit = RequestInit & { timeoutMs?: number };

export async function apiFetch<T>(path: string, init: ApiInit = {}): Promise<T> {
  const response = await apiFetchResponse<T>(path, init);
  return response.data;
}

export async function apiFetchResponse<T>(
  path: string,
  init: ApiInit = {},
): Promise<{ data: T; headers: Headers }> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, signal, headers, ...rest } = init;
  const timeout = AbortSignal.timeout(timeoutMs);
  const response = await fetch(resolveApiUrl(path), {
    ...rest,
    cache: 'no-store',
    headers: {
      accept: 'application/json',
      ...(rest.body === undefined ? {} : { 'content-type': 'application/json' }),
      ...headerRecord(headers),
    },
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw await toApiError(response);
  const data = response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  return { data, headers: response.headers };
}

export function resolveApiUrl(path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`;
  if (typeof window === 'undefined') {
    const base = (process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');
    return `${base}${suffix}`;
  }
  return `/api${suffix}`;
}

async function toApiError(response: Response): Promise<ApiError> {
  const text = await response.text();
  const parsed = parseJson(text);
  if (isProblem(parsed)) {
    return new ApiError({
      status: parsed.status || response.status,
      code: parsed.code,
      detail: parsed.detail,
      lines: parsed.lines,
      errors: parsed.errors,
    });
  }
  return new ApiError({
    status: response.status,
    detail: text || response.statusText || 'Request failed.',
  });
}

function parseJson(text: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'invalid JSON';
    return { parseError: message };
  }
}

function isProblem(value: unknown): value is ProblemDetails {
  if (!value || typeof value !== 'object') return false;
  const body = value as Record<string, unknown>;
  return typeof body.detail === 'string' && typeof body.code === 'string' && typeof body.status === 'number';
}

function knownCode(code: string | undefined): ErrorCode {
  const parsed = ErrorCode.safeParse(code);
  return parsed.success ? parsed.data : 'INTERNAL_ERROR';
}

function headerRecord(headers: HeadersInit | undefined): Record<string, string> {
  if (!headers) return {};
  if (headers instanceof Headers) return Object.fromEntries(headers.entries());
  if (Array.isArray(headers)) return Object.fromEntries(headers);
  return headers;
}
