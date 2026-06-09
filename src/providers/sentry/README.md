# Sentry provider

Sends telemetry events to [Sentry](https://sentry.io). Install optional peers for your runtime:

- `@sentry/browser` (client)
- `@sentry/node` (server)
- `@sentry/react` (React Router library mode)
- `@sentry/react-router` (React Router framework mode)
- `@sentry/profiling-node` (server profiling)

## Definition

**Client (browser / SPA):**

```ts
import { Sentry } from "@komerce/telemetry/providers/sentry/client";

Sentry({
  dsn?: string;
  environment?: string;
  release?: string;
  features?: { tracing?, replay?, reactRouter?, … };
  inject?: { client?: SentryLike };
});
```

**Server (Node / SSR server entry):**

```ts
import { Sentry } from "@komerce/telemetry/providers/sentry/server";

Sentry({
  dsn?: string;
  features?: { tracing?, profiling?, … };
  inject?: { server?: SentryLike };
});
```

Import client and server from **separate config modules** (`telemetry.client.ts` / `telemetry.server.ts`) so each bundle only loads its graph.

## Init timing

| Mode | When `Sentry.init` runs |
| ---- | ----------------------- |
| Default / framework | `telemetry.initClient()` → `TelemetryClient.prepareProviders()` (Sentry `prepare()`) |
| Library (`reactRouter.mode: "library"`) | `init.extensions.sentry.reactRouter.initLibrarySentry(hooks)` or `<ReactRouterSentryInstrumentation />` |

## React Router extras

Import `@komerce/telemetry/providers/sentry/react-router` in **config** (registers loaders + init extension contributor):

```ts
import { createTelemetry } from "@komerce/telemetry/setup";
import { reactRouter } from "@komerce/telemetry/adapter/react-router";
import { Sentry } from "@komerce/telemetry/providers/sentry/client";
import "@komerce/telemetry/providers/sentry/react-router";

// entry.client.ts — init + listen + bind only
const init = await telemetry.initClient();

// downstream (hydration shell, etc.)
init.extensions.sentry?.reactRouter?.hydrationProps;
await init.extensions.sentry?.reactRouter?.initLibrarySentry?.();

const serverInit = await telemetry.initServer();
await serverInit.extensions.sentry?.reactRouter?.serverInstrumentations?.();
```

Direct helpers:

```ts
import {
  getReactRouterSentryHydrationProps,
  exportReactRouterSentryServerInstrumentations,
  ReactRouterSentryInstrumentation,
} from "@komerce/telemetry/providers/sentry/react-router";
```

## Files

| File | Purpose |
| ---- | ------- |
| `create.ts` | Provider runtime, SDK load, `ensureSentryInitialized` |
| `registry.ts` | Per-plan `SentryClientRegistry` |
| `schema.ts` / `features.ts` | Config parsing |
| `init.ts` | `buildSentryInitOptions` |
| `react-router.ts` | Tracing integrations & hydration helpers |
| `react-router/init-extras.ts` | Init extension contributor for `extensions.sentry.reactRouter` |
| `react-router/instrumentation.tsx` | Library mode component + `initReactRouterLibrarySentry` |

Tests: `create.test.ts`, `init.test.ts`, `features.test.ts`.
