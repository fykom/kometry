# Monitoring providers

Telemetry events flow to **providers** — pluggable backends that receive `TelemetryEvent` via `send()`.

## Layout

| Folder | Schema `type` | Import | Definition |
| ------ | ------------- | ------ | ---------- |
| [`console/`](./console/README.md) | `console` | `@komerce/telemetry/providers/console` → `Console` | Core plugin (always registered) |
| [`http/`](./http/README.md) | `http` | `@komerce/telemetry/providers/http` → `Http` | Registers plugin on import |
| [`callback/`](./callback/README.md) | `callback` | `@komerce/telemetry/providers/callback` → `Callback` | Registers plugin on import |
| [`sentry/`](./sentry/README.md) | `sentry` | `@komerce/telemetry/providers/sentry/client` atau `/server` → `Sentry` | Registers plugin on import |

## Plugin registry

- `plugins/registry.ts` — `registerProviderPlugin` / `createProviderFromPlugin`
- `factory.ts` — registers **console** only; optional providers register in their `definition.ts`
- `plugin-context.ts` — per-client `SentryClientRegistry` + callback registration

Schema: core types in [`../schema/provider-core.ts`](../schema/provider-core.ts); Sentry in [`sentry/schema.ts`](./sentry/schema.ts).

## Usage

```ts
import { createTelemetry } from "@komerce/telemetry/setup";
import { Console } from "@komerce/telemetry/providers/console";
import { Sentry } from "@komerce/telemetry/providers/sentry/client";

export const telemetry = createTelemetry({
  appId: "shop",
  runtime: "client",
  providers: [Console(), Sentry({ dsn: "https://…" })],
});
```

Omit `providers` → default `Console()` in the plan.

## Runtime scope

`runtime: "client" | "server" | "both"` (default `"both"`) — filtered per active client via `runtime-filter.ts`.

## Adding a provider

**Panduan lengkap:** [docs/ADDING_A_PROVIDER.md](../../docs/ADDING_A_PROVIDER.md) (checklist, schema, `prepare` / `inject`, export paket, contoh).

Ringkas:

1. Schema di `provider-core.ts` atau `providers/<name>/schema.ts`.
2. `create.ts` + `definition.ts` dengan `registerProviderPlugin("your-type", …)`.
3. Export subpath `@komerce/telemetry/providers/<name>` + entri `tsup`.

Sentry (dan provider lain) boleh memakai `prepare()` — dipanggil lewat `TelemetryClient.prepareProviders()` pada `initClient()` / `initServer()`.
