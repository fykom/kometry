# Telemetry flow (`createTelemetry`)

## Golden rule

Every app follows the same pipeline — no alternate setup path:

1. **`telemetry.config.ts`** — `createTelemetry` from `@komerce/telemetry/setup`, platform from `@komerce/telemetry/adapter/*`, providers from `@komerce/telemetry/providers/*`.
2. **Entry** — `const init = await telemetry.initClient()` or `telemetry.initServer()`; then `bindClient(init.api)` / `bindServer(init.api)`. Nothing else in entry.
3. **Downstream** — route modules, hydration shells, and SSR handlers import `init` from entry when they need `init.extensions`, adapters, or `telemetry.module`.

## 1. Config (build time / Node)

`telemetry.config.ts` — setup + adapter + providers:

```ts
// telemetry.client.ts
import { createTelemetry } from "@komerce/telemetry/setup";
import { Console } from "@komerce/telemetry/providers/console";
import { reactRouter } from "@komerce/telemetry/adapter/react-router";
import { Sentry } from "@komerce/telemetry/providers/sentry/client";
import "@komerce/telemetry/providers/sentry/react-router";

export const telemetry = createTelemetry({
  appId: "shop",
  platform: reactRouter,
  runtime: "client",
  providers: [
    Console(),
    Sentry({
      dsn: process.env.SENTRY_DSN!,
      features: { reactRouter: { mode: "framework" } },
    }),
  ],
  ssr: true,
});
```

- `createTelemetry` builds a **plan** (providers, platform, per-handle `SentryClientRegistry`).
- Provider subpaths may register **init extension contributors** (side-effect on import).
- No `TelemetryClient` yet — no globals, no `window` listeners, no `Sentry.init`.

## 2. Entry bootstrap

**Client** (`entry.client.ts`):

```ts
import { bindClient } from "@komerce/telemetry/client";
import { telemetry } from "./telemetry.config";

export const init = await telemetry.initClient();
init.listenUnhandledErrors();
bindClient(init.api);
```

**Server** (`entry.server.ts`):

```ts
import { bindServer } from "@komerce/telemetry/server";
import { telemetry } from "./telemetry.config";

export const init = await telemetry.initServer();
init.listenUnhandledErrors();
bindServer(init.api);
```

`initClient` / `initServer`:

1. Create cold `TelemetryClient` for that runtime.
2. `prepareProviders()` — each provider may run eager setup (Sentry: `Sentry.init` for framework/default; library mode defers).
3. Return `api`, `module`, `extensions` (merged from registered provider contributors), `listenUnhandledErrors()`, `dispose()`.

**RR + Sentry downstream** (e.g. `hydration.client.tsx`):

```ts
import { init } from "./entry.client";
init.extensions.sentry?.reactRouter?.hydrationProps;
```

## 3. Feature code

```ts
import { log, captureError } from "@komerce/telemetry/client";
import { captureError as captureSentry } from "@komerce/telemetry/client/sentry";
```

`/client` and `/server` fan out to every provider on the plan. `/client/sentry` and `/server/sentry` use the same bound `init.api` but only invoke providers with `type: "sentry"`.

No global telemetry client registry; no hidden ctor side effects.

## 4. UI adapters

Pass **`client`** explicitly:

```tsx
import { RouteErrorReporter } from "@komerce/telemetry/react-router/adapter";

<RouteErrorReporter client={init.api} />
```

`telemetry.module.useTelemetry()` still works inside `Provider` after init.

## 5. Provider plugins

| Type       | Plugin registration              | Schema                         |
| ---------- | -------------------------------- | ------------------------------ |
| `console`  | core bootstrap                   | `schema/provider-core.ts`      |
| `http`     | core bootstrap                   | `schema/provider-core.ts`      |
| `callback` | core bootstrap                   | `schema/provider-core.ts`      |
| `sentry`   | `providers/sentry/plugin.ts`     | `providers/sentry/schema.ts`     |

Sentry SDK loads via **optional** `@sentry/*` peers. Injected SDKs: `Sentry({ inject: { client, server } })` on the plan's `SentryClientRegistry`.

## 6. React Router Sentry modes

| Mode        | Init timing                                      |
| ----------- | ------------------------------------------------ |
| `framework` | `initClient()` → Sentry `prepare()` + `extensions.sentry.reactRouter.hydrationProps` |
| `library`   | `init.extensions.sentry.reactRouter.initLibrarySentry(hooks)` or `<ReactRouterSentryInstrumentation />` from `providers/sentry/react-router` |

## 7. Examples

See [`examples/react-router-ssr/`](../examples/react-router-ssr/) for framework vs library Sentry modes.

## 8. Bundle targets

| Import                         | Should contain        |
| ------------------------------ | --------------------- |
| `@komerce/telemetry/client`    | facade only           |
| `@komerce/telemetry/setup`     | core `createTelemetry` + init extras registry merge |
| `@komerce/telemetry/adapter/vue2` | `vue2` platform + Vue 2 installers |
| `@komerce/telemetry/adapter/react-router` | `reactRouter` platform + RR UI only (no Sentry) |
| `@komerce/telemetry/providers/console` | Console provider |
| `@komerce/telemetry/providers/sentry/client` (or `/server`) | Sentry plugin (no RR helpers in static graph) |
| `@komerce/telemetry/providers/sentry/react-router` | RR Sentry init extras contributor + loaders |

Run `npm run build && npm run test:bundle` after changes.
