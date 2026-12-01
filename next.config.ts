import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const api = process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api';
const appRoot = path.dirname(fileURLToPath(import.meta.url));
// The shared contract package sits next to this app. Turbopack only resolves it
// when the root includes that folder.
const repoRoot = path.resolve(appRoot, '..');

const nextConfig: NextConfig = {
  // Catalog and order pages must show live stock. Next 16 only allows
  // partialPrefetching when cacheComponents is on, which would freeze those pages.
  cacheComponents: false,
  turbopack: {
    root: repoRoot,
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${api}/:path*` }];
  },
};

export default nextConfig;
