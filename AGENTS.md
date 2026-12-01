# ShopStream storefront

This folder is the frontend repo. Open it as the workspace root.

## Run

```bash
pnpm install
pnpm dev
```

The app listens on port 3000. Copy `.env.example` to `.env`. `API_INTERNAL_URL` is where server-side fetches and the `/api` rewrite send traffic. The default is `http://localhost:4000/api`. Start the backend repo first.

## Layout

- `src/app` is the Next.js routes. `src/features` holds cart, catalog, search, discovery, orders, and the assistant panel.
- `src/lib/stores` is Zustand. `src/lib/api` is the HTTP client.
- `@shopstream/contracts` is the sibling `../packages/contracts` package, linked into this app. Run `pnpm install` there once so its build can resolve `zod`. Scripts build it before `dev`, `build`, and `typecheck`. Do not copy it into this repo. `next.config.ts` sets the Turbopack root to the parent so that link can be bundled.
- Design tokens live in `src/app/globals.css`.

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
```

The API is the sibling `backend` repo. Do not import its source. Both apps link the same `../packages/contracts` package. Approved layout exception: these stay separate pnpm workspaces. `plan.md` still describes one root workspace; do not merge them back unless asked. `cacheComponents` stays off so stock stays live.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
