# React Router SSR — Sentry framework mode (reference)

Copy-paste wiring for `@komerce/telemetry` when Sentry uses **`reactRouter.mode: "framework"`** (Sentry `prepare()` runs on `initClient()`, hydration instrumentations come from `init.reactRouter.hydrationProps`).

Not a standalone app. For a runnable demo, use [`../minimal-vite/`](../minimal-vite/) (`npm run dev:framework`).

## File map

| File | Role |
| ---- | ---- |
| `telemetry.config.ts` | `createTelemetry` + split `Sentry({ client, server })` with `mode: "framework"` |
| `entry.client.tsx` | `initClient()` → `listenUnhandledErrors()` → `bindClient`; export `sentryHydration` |
| `entry.server.tsx` | `initServer()` → `bindServer`; `serverInstrumentations` + `handleRequest` SSR scope |
| `app/hydration.client.tsx` | Pass `hydrationProps.instrumentations` + `onHydrationError` to `HydratedRouter` |
| `app/root.tsx` | `telemetry.module.Provider` + route `ErrorBoundary` → `RootErrorBoundary` |
| `app/RootErrorBoundary.tsx` | `RouteErrorReporter` with `client={init.api}` |
| `app/routes/home.tsx` | Feature code: `@komerce/telemetry/client` only (after bind) |

## Flow

1. **Config** — `telemetry.config.ts` only imports `@komerce/telemetry/setup` and provider/platform subpaths.
2. **Entries** — top-level `await telemetry.initClient()` / `initServer()`, then `bindClient` / `bindServer`.
3. **Framework extras** — use `init.reactRouter` from step 2 (no parallel `Sentry.init` in app code).
4. **UI** — adapters get `client={init.api}` explicitly.

See [docs/FLOW.md](../../../docs/FLOW.md) and the parent [../README.md](../README.md).

## Peers

Install in your app when using this wiring:

- `@sentry/react-router` (framework tracing + server instrumentations)
- `@sentry/browser` / `@sentry/node` (or inject SDKs via `Sentry({ inject: { … } })`)

## Migrating from v0.1 `entry.client.tsx`

| v0.1 (legacy) | v0.2 (this example) |
| ------------- | ------------------- |
| `registerSentryClient(SentryBrowser, "client")` | `Sentry({ inject: { client: SentryBrowser } })` in `telemetry.config.ts` |
| `const { telemetry } = await import("./telemetry")` | `import { telemetry } from "./telemetry.config"` + top-level `await telemetry.initClient()` |
| `<telemetry.Provider>` | `<telemetry.module.Provider>` (after `initClient()`) |
| `onHydrationError()` (no args, global client) | `onHydrationError({ client: init.api })` |
| `HydratedRouter unstable_onError={…}` | `onError={…}` + `instrumentations={init.reactRouter.hydrationProps.instrumentations}` |
| No `bindClient` | `bindClient(init.api)` for `@komerce/telemetry/client` in routes |

Injecting `@sentry/browser` in v0.2:

```ts
import * as SentryBrowser from "@sentry/browser";
import type { SentryLike } from "@komerce/telemetry/providers/sentry/client";

Sentry({
  inject: { client: SentryBrowser as SentryLike },
  client: {
    dsn: import.meta.env.VITE_SENTRY_DSN,
    features: { reactRouter: { mode: "framework", useInstrumentationAPI: true } },
  },
});
```

`entry.client.tsx` in this folder mirrors a typical `hydrateRoot` + `HydratedRouter` setup.

## Migrating from v0.1 `entry.server.tsx`

If your server entry still looks like this (pre-0.2), it will not match this folder on purpose:

| v0.1 (legacy) | v0.2 (this example) |
| ------------- | ------------------- |
| `registerSentryClient(SentryNode, "server")` | `Sentry({ inject: { server: SentryNode } })` in `telemetry.config.ts` (or install `@sentry/node` peer) |
| `exportReactRouterSentryServerInstrumentations()` from `@komerce/telemetry` | `(await init.reactRouter?.serverInstrumentations?.())` **after** `initServer()` |
| `const { telemetry } = await import("./telemetry")` | `import { telemetry } from "./telemetry.config"` + top-level `await telemetry.initServer()` |
| `telemetry.runWithReactRouterRequest(...)` | `telemetry.module.runWithReactRouterRequest(...)` (requires `initServer()` first) |
| No `bindServer` | `bindServer(init.api)` so `@komerce/telemetry/server` works in loaders/actions |

`registerSentryClient` and root-level Sentry helpers were removed in **0.2.0** — see [CHANGELOG.md](../../../CHANGELOG.md).

Your stream handler (`PassThrough`, `renderToPipeableStream`, `isbot`, `@react-router/node`) stays in the app — only the **telemetry boundary** changes:

```ts
// v0.1
return telemetry.runWithReactRouterRequest(request, () => new Promise((resolve, reject) => {
  // … renderToPipeableStream …
}));

// v0.2 (after initServer + bindServer at top of entry.server)
return telemetry.module.runWithReactRouterRequest(request, () => new Promise((resolve, reject) => {
  // … same renderToPipeableStream body …
}));
```

Injecting `@sentry/node` in v0.2 (replaces `registerSentryClient`):

```ts
import * as SentryNode from "@sentry/node";
import type { SentryLike } from "@komerce/telemetry/providers/sentry/server";

Sentry({
  inject: { server: SentryNode as SentryLike },
  server: { dsn: process.env.SENTRY_DSN, features: { reactRouter: { mode: "framework" } } },
});
```
