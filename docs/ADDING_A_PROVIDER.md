# Panduan: menambahkan provider baru

Dokumen ini menjelaskan cara menambahkan backend monitoring baru ke `@komerce/telemetry` (mis. Datadog, OpenTelemetry exporter, webhook internal) dengan pola yang sama seperti `http`, `callback`, dan `sentry`.

## Konsep singkat

```
telemetry.config.ts
  providers: [ MyBackend({ ... }) ]   ← TelemetryProviderDefinition
       │
       ▼
createTelemetry() → plan (ProviderConfig[] + registry)
       │
       ▼
initClient() / initServer()
  1. TelemetryClient dibuat → createProviderFromConfig() per provider aktif
  2. client.prepareProviders()     ← opsional, eager init
  3. captureError / log → provider.send(event)
```

| Lapisan | Tanggung jawab |
|--------|----------------|
| **Definition** (`MyBackend()`) | Builder config; opsional `inject()` sebelum runtime ada |
| **Schema** | Validasi JSON / object → `ProviderConfig` |
| **Plugin** | `registerProviderPlugin(type, factory)` → `TelemetryProvider` |
| **`TelemetryProvider`** | `prepare?()`, `send()`, `flush?()` |

Provider **tidak** boleh di-export dari `@komerce/telemetry/setup`. App meng-import subpath `@komerce/telemetry/providers/<nama>` agar bundle setup tetap kecil.

---

## Kapan schema di core vs di folder provider?

| Situasi | Letak schema |
|---------|----------------|
| Provider sederhana, tanpa peer berat (seperti `http`, `callback`) | `src/schema/provider-core.ts` + cabang di `parseCoreProviderConfig` |
| Provider kompleks, peer opsional, banyak opsi (seperti `sentry`) | `src/providers/<nama>/schema.ts` + cabang di `parseProviderConfig` (`schema/provider.ts`) |

Aturan: `ProviderConfig` di `schema/provider.ts` harus mengenali `type` baru (union type + parser).

---

## Checklist implementasi

### 1. Folder dan file

```
src/providers/<nama>/
  create.ts       # createXxxProvider(config, runtime, ctx?) → TelemetryProvider
  definition.ts   # registerProviderPlugin + export function Xxx()
  index.ts        # re-export publik
  schema.ts       # (opsional) tipe + parseXxxProviderConfig
  create.test.ts  # vitest
  README.md       # API singkat untuk konsumen
```

### 2. Tipe config

**Opsi A — core** (`provider-core.ts`):

```ts
export interface WebhookProviderConfig {
  type: "webhook";
  id?: string;
  url: string;
  runtime: ProviderRuntimeScope;
}
```

Tambahkan ke `CoreProviderConfig` dan parser di `parseCoreProviderConfig` (`if (type === "webhook") { ... }`).

**Opsi B — lokal** (`providers/webhook/schema.ts`):

```ts
export interface WebhookProviderConfig {
  type: "webhook";
  // ...
}

export function parseWebhookProviderConfig(input: unknown): WebhookProviderConfig {
  // validasi ketat, throw schemaError(...)
}
```

Di `schema/provider.ts`:

```ts
export type ProviderConfig = CoreProviderConfig | SentryProviderConfig | WebhookProviderConfig;

export function parseProviderConfig(input: unknown): ProviderConfig {
  const type = (input as Record<string, unknown>).type;
  if (type === "webhook") return parseWebhookProviderConfig(input);
  if (type === "sentry") return parseSentryProviderConfig(input);
  return parseCoreProviderConfig(input);
}
```

### 3. `create.ts` — runtime instance

Implementasi minimal:

```ts
import type { TelemetryProvider } from "../../core/types.js";
import type { WebhookProviderConfig } from "./schema.js"; // atau provider-core

export function createWebhookProvider(
  config: WebhookProviderConfig,
): TelemetryProvider {
  const id = config.id ?? "webhook";

  return {
    id,
    async send(event) {
      await fetch(config.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
      });
    },
  };
}
```

Hook opsional:

| Hook | Kapan dipakai | Contoh |
|------|----------------|--------|
| `prepare()` | Init async **sebelum** event pertama; dipanggil dari `initClient()` / `initServer()` | Sentry `Sentry.init`, koneksi persistent |
| `flush()` | Drain buffer / kirim sisa antrian | HTTP batch, file sink |
| `send()` | Setiap event telemetry | Semua provider |

`prepare()` dipanggil otomatis lewat `TelemetryClient.prepareProviders()` — **tidak** perlu kode khusus di `setup/create.ts`.

### 4. `definition.ts` — plugin + builder

Wajib memanggil `registerProviderPlugin` saat modul di-import (side effect terkontrol):

```ts
import { registerProviderPlugin } from "../plugins/registry.js";
import type { TelemetryProviderDefinition } from "../types.js";
import { createWebhookProvider } from "./create.js";
import type { WebhookProviderConfig } from "./schema.js";

registerProviderPlugin("webhook", (config, _runtime) =>
  createWebhookProvider(config as WebhookProviderConfig),
);

export function Webhook(
  config: Omit<WebhookProviderConfig, "type">,
): TelemetryProviderDefinition {
  return {
    id: config.id ?? "webhook",
    type: "webhook",
    toProviderConfig: () => ({ type: "webhook", runtime: "both", ...config }),
    // inject(ctx) { ... }  // hanya jika perlu registry / handler sebelum client dibuat
  };
}
```

**`inject(ctx)`** — gunakan jika perlu mendaftarkan sesuatu ke `ProviderInjectionContext` sebelum `TelemetryClient` dibuat:

- `ctx.registerCallback(id, handler)` — pola `Callback`
- `ctx.sentryRegistry.register(client, "client")` — pola `Sentry`

Untuk dependency injection baru (bukan Sentry/callback), pertimbangkan memperluas `ProviderInjectionContext` di `providers/types.ts` dengan sengaja — jangan menarik provider lain ke core tanpa alasan.

### 5. `index.ts`

```ts
export { createWebhookProvider } from "./create.js";
export { Webhook } from "./definition.js";
export type { WebhookProviderConfig } from "./schema.js";
```

### 6. Export paket + build

**`package.json`** — tambahkan di `exports`:

```json
"./providers/webhook": {
  "types": "./dist/providers/webhook/index.d.ts",
  "import": "./dist/providers/webhook/index.js"
}
```

**`tsup.config.ts`** — entry:

```ts
"providers/webhook/index": "src/providers/webhook/index.ts",
```

**`scripts/pack-report.mjs`** — tambahkan subpath ke array `subpaths` + entri di `map` (agar laporan ukuran tetap lengkap).

Peer dependencies berat (`@sentry/*`, SDK vendor) → **optional** `peerDependencies` + `peerDependenciesMeta.optional`, load via dynamic `import()` di dalam `create.ts`.

### 7. Dokumentasi & tes

- `src/providers/<nama>/README.md` — API builder + perilaku `send` / `prepare` / `flush`
- `create.test.ts` — minimal: `send` terpanggil, `prepare` idempotent (jika ada)
- Update [`src/providers/README.md`](../src/providers/README.md) tabel provider

Jalankan:

```bash
npm run build
npm run typecheck
npm test
npm run test:bundle
```

---

## Penggunaan di aplikasi

```ts
// telemetry.config.ts
import { createTelemetry } from "@komerce/telemetry/setup";
import { Console } from "@komerce/telemetry/providers/console";
import { Webhook } from "@komerce/telemetry/providers/webhook";

export const telemetry = createTelemetry({
  appId: "shop",
  runtime: "client",
  providers: [
    Console(),
    Webhook({ url: "https://ingest.example.com/events", runtime: "client" }),
  ],
});
```

Import subpath **mendaftarkan plugin** lewat `definition.ts`. Tanpa import itu, runtime akan error:

```text
[telemetry] No provider plugin registered for type "webhook".
Import the provider subpath (e.g. @komerce/telemetry/providers/webhook) when using createTelemetry with Webhook().
```

---

## Runtime scope

Field `runtime: "client" | "server" | "both"` (default `"both"`) difilter di `providerMatchesRuntime` — provider hanya dipasang pada `TelemetryClient` yang sesuai.

Untuk logic khusus per runtime di `create`, gunakan parameter `runtime` pada plugin factory:

```ts
registerProviderPlugin("webhook", (config, runtime, ctx) =>
  createWebhookProvider(config as WebhookProviderConfig, runtime),
);
```

---

## Referensi implementasi

| Provider | Kompleksitas | Pelajari untuk |
|----------|--------------|----------------|
| [`console`](../src/providers/console/) | Minimal | Plugin + `createConsoleProvider` |
| [`http`](../src/providers/http/) | Sedang | `send`, batching, `flush`, schema core |
| [`callback`](../src/providers/callback/) | Sedang | `inject()` + handler registry |
| [`sentry`](../src/providers/sentry/) | Tinggi | Schema lokal, `prepare()`, peer opsional, `inject()` registry |

---

## Larangan / best practice

1. **Jangan** menambahkan provider ke `setup/index.ts` — semua provider di-export dari `@komerce/telemetry/providers/<nama>`.
2. **Jangan** meng-import React, Vue, `@sentry/*`, atau SDK berat dari file yang di-pull oleh `setup` secara statis.
3. **Jangan** mengandalkan global singleton untuk state provider — gunakan closure di `createXxxProvider` atau registry per-plan (`SentryClientRegistry`).
4. **Do** validasi config di parser schema, bukan hanya di builder.
5. **Do** gunakan `Promise.allSettled` pola yang sama di `send` — error satu provider tidak memblokir yang lain (sudah di `TelemetryClient.sendToProviders`).

---

## Alur review PR internal

- [ ] Schema + `ProviderConfig` union
- [ ] Plugin terdaftar di `definition.ts`
- [ ] Export `package.json` + `tsup`
- [ ] README provider + baris di `src/providers/README.md`
- [ ] Unit test
- [ ] `npm run test:bundle` (setup tetap tanpa string import vendor di graf statis)
- [ ] Contoh pemakaian di `examples/` (opsional, disarankan untuk provider non-trivial)

Lihat juga [FLOW.md](./FLOW.md) untuk bootstrap aplikasi dan [PUBLISH.md](./PUBLISH.md) sebelum rilis.
