# React Router SSR — consumer migration examples

## Reference snippets

Reference wiring for `@komerce/telemetry` after `createTelemetry` (not runnable as a standalone app).

| Folder | Sentry React Router mode |
| ------ | ------------------------ |
| [`framework-mode/`](./framework-mode/) | `mode: "framework"` — `hydrationProps`, `serverInstrumentations`, SSR `handleRequest` (see its README) |

Shared rules (same for every case):

1. **Setup** — only `createTelemetry` in `telemetry.config.ts` (`@komerce/telemetry/setup` + providers/platforms).
2. **Init** — `entry.client` / `entry.server` call `telemetry.initClient()` / `telemetry.initServer()`, then `bindClient(init.api)` / `bindServer(init.api)`.
3. **Use outputs** — UI adapters, Sentry extras, and SSR helpers take `init` / `telemetry` from step 2 (`init.api`, `init.reactRouter`, `telemetry.module`). No parallel `Sentry.init` or global telemetry clients.
4. Feature bundles import `@komerce/telemetry/client` (or `/server`) only after bind.
5. `listenUnhandledErrors()` is explicit.
6. Adapters require `client={init.api}` (no global fallback).
