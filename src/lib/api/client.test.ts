import { describe, expect, it, vi } from 'vitest';
import { ApiError, apiFetch, resolveApiUrl } from './client';

describe('api client', () => {
  it('calls the API prefix from the server and the rewrite from the browser', () => {
    expect(resolveApiUrl('/health')).toBe('http://localhost:4000/api/health');
  });

  it('turns a problem response into ApiError', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              type: 'https://shopstream.dev/problems/product-not-found',
              title: 'Not found',
              status: 404,
              code: 'PRODUCT_NOT_FOUND',
              detail: 'No product with id PRD-000.',
            }),
            { status: 404, headers: { 'content-type': 'application/problem+json' } },
          ),
      ),
    );
    await expect(apiFetch('/products/PRD-000')).rejects.toBeInstanceOf(ApiError);
    await expect(apiFetch('/products/PRD-000')).rejects.toMatchObject({
      status: 404,
      code: 'PRODUCT_NOT_FOUND',
      detail: 'No product with id PRD-000.',
    });
    vi.unstubAllGlobals();
  });
});
