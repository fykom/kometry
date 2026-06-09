# Konsep: `createTelemetry`, Provider, dan Adapter

Dokumen ini menjelaskan tiga pilar setup `@komerce/telemetry` — bagaimana masing-masing bekerja dan bagaimana mereka saling terhubung. Untuk alur bootstrap end-to-end, lihat juga [FLOW.md](./FLOW.md).

## Gambaran umum

| Konsep | Pertanyaan yang dijawab | Kapan aktif |
|--------|-------------------------|-------------|
| **`createTelemetry`** | Bagaimana aplikasi mendaftarkan konfigurasi telemetry? | Build time / saat modul config di-import |
| **Provider** | Ke mana event (error, log, breadcrumb) dikirim? | Runtime, setelah `initClient()` / `initServer()` |
| **Adapter** (`platform`) | Bagaimana framework (React Router, Vue, Nuxt, …) terhubung ke telemetry? | Saat `buildModule()` dan pemasangan UI/DI |

```mermaid
flowchart TB
  subgraph config ["telemetry.config.ts (build time)"]
    CT["createTelemetry({ platform, providers, ... })"]
    AD["adapter: reactRouter / vue3 / …"]
    PR["providers: Console(), Sentry(), …"]
    CT --> PLAN["TelemetryPlan"]
    AD --> PLAN
    PR --> PLAN
  end

  subgraph entry ["entry.client.ts / entry.server.ts (runtime)"]
    INIT["initClient() / initServer()"]
    BIND["bindClient() / bindServer()"]
    INIT --> CLIENT["TelemetryClient"]
    INIT --> MODULE["telemetry.module"]
    BIND --> FACADE["@komerce/telemetry/client"]
  end

  PLAN --> INIT
  CLIENT --> SEND["provider.send(event)"]
  MODULE --> ADAPT["RouteErrorReporter, useTelemetry(), …"]
```

---

## `createTelemetry`

`createTelemetry` adalah **titik masuk tunggal** untuk mendeklarasikan telemetry di aplikasi. Fungsi ini **tidak** langsung menginisialisasi Sentry, tidak memasang listener `window`, dan tidak membuat koneksi jaringan — ia hanya membangun **rencana** (`TelemetryPlan`) dan mengembalikan **handle** yang bisa di-init nanti.

### Input

```ts
import { createTelemetry } from "@komerce/telemetry/setup";
import { reactRouter } from "@komerce/telemetry/adapter/react-router";
import { Console } from "@komerce/telemetry/providers/console";
import { Sentry } from "@komerce/telemetry/providers/sentry/client";

export const telemetry = createTelemetry({
  appId: "shop",
  platform: reactRouter,          // adapter (opsional; default: browser)
  runtime: "client",
  providers: [Console(), Sentry({ dsn: "…" })],
  ssr: true,
  environment: "production",
});
```

Tipe input: `CreateTelemetryInput` — gabungan konfigurasi modul (`appId`, `ssr`, `client`/`server` overrides, …) plus:

- `platform?` — objek `TelemetryPlatform` dari subpath `@komerce/telemetry/adapter/*`
- `providers?` — array `TelemetryProviderDefinition` dari `@komerce/telemetry/providers/*`

### Apa yang terjadi di dalamnya

1. **`buildTelemetryPlan(input)`** (`src/setup/plan.ts`):
   - Memilih platform (`input.platform` atau `defaultTelemetryPlatform` dengan `id: "browser"`).
   - Membuat `SentryClientRegistry` per handle (untuk injeksi SDK Sentry opsional).
   - Memanggil `resolveProviderDefinitions()` — setiap definition di-resolve ke `ProviderConfig[]`.
   - Jika tidak ada provider, fallback ke `Console()` default.
   - Menyusun `moduleInput` (config DI + `ssr` dari platform jika tidak di-set).

2. **`TelemetryHandleImpl`** (`src/setup/create.ts`) menyimpan plan dan menunda pembuatan client:
   - `telemetry.plan` — rencana readonly.
   - `telemetry.module` — modul DI/framework; dibangun lewat `platform.buildModule()` saat pertama kali diakses.
   - `telemetry.initClient()` / `telemetry.initServer()` — membuat runtime sungguhan.

### Lifecycle init

```ts
const init = await telemetry.initClient();
init.listenUnhandledErrors();  // opsional, eksplisit
bindClient(init.api);
```

`initClient()` / `initServer()`:

| Langkah | Deskripsi |
|---------|-----------|
| 1 | `createRuntimeFromPlan(plan, runtime)` → `TelemetryClient` |
| 2 | Merge config shared + override `client` / `server` |
| 3 | Filter provider aktif untuk runtime (`client` / `server` / `both`) |
| 4 | `createProviderFromConfig()` per provider → instance `TelemetryProvider` |
| 5 | `prepareProviders()` — setup eager (mis. `Sentry.init`) |
| 6 | Return `{ api, module, extensions, listenUnhandledErrors, dispose }` |

**Penting:** `extensions` digabung dari contributor yang terdaftar lewat side-effect import (mis. `@komerce/telemetry/providers/sentry/react-router`).

### Kapan plan vs runtime

| Fase | Ada `TelemetryClient`? | Side effect global? |
|------|------------------------|---------------------|
| Setelah `createTelemetry()` | Tidak | Tidak |
| Setelah `initClient()` / `initServer()` | Ya (per runtime) | Hanya jika provider `prepare()` atau `listenUnhandledErrors()` dipanggil |

---

## Provider

Provider adalah **backend monitoring** — komponen yang menerima `TelemetryEvent` dan mengirimkannya ke tujuan (console, HTTP endpoint, Sentry, callback custom, …).

### Tiga lapisan provider

```
TelemetryProviderDefinition     ← builder di telemetry.config.ts
        │  toProviderConfig() / inject()
        ▼
ProviderConfig                  ← schema tervalidasi (JSON-serializable)
        │  createProviderFromPlugin()
        ▼
TelemetryProvider               ← instance runtime di TelemetryClient
        │  prepare?(), send(), flush?()
        ▼
Backend (console, Sentry SDK, fetch, …)
```

#### 1. Definition (`TelemetryProviderDefinition`)

Dideklarasikan di config sebagai builder yang ramah TypeScript:

```ts
// Contoh: Console()
{
  id: "console",
  type: "console",
  toProviderConfig(): ProviderConfig { … },
  inject?(ctx): void { … },  // opsional, sebelum client dibuat
}
```

- **`toProviderConfig()`** — menghasilkan satu entri config.
- **`toProviderConfigs()`** — opsional (Sentry bisa menghasilkan config client + server terpisah).
- **`inject(ctx)`** — mendaftarkan dependency sebelum runtime ada (mis. injeksi `@sentry/browser` ke registry, atau callback handler).

Definition di-resolve di `resolveProviderDefinitions()` (`src/providers/resolve-definitions.ts`):

1. Panggil `inject()` semua definition (urutan array).
2. Flatten hasil `toProviderConfig()` / `toProviderConfigs()`.

#### 2. Schema (`ProviderConfig`)

Config terstruktur yang dipakai internal — divalidasi di `src/schema/`. Tiap provider punya `type` (`console`, `http`, `callback`, `sentry`, …) dan opsi seperti `runtime: "client" | "server" | "both"`.

#### 3. Plugin registry → `TelemetryProvider`

Saat subpath provider di-import, plugin mendaftarkan factory:

```ts
registerProviderPlugin("sentry", (config, runtime, ctx) =>
  createSentryProvider(config, runtime, ctx.sentryRegistry),
);
```

`TelemetryClient` memanggil `createProviderFromPlugin()` untuk setiap config yang cocok dengan runtime aktif.

Interface runtime (`src/core/types.ts`):

```ts
interface TelemetryProvider {
  readonly id: string;
  readonly type: TelemetryProviderType;
  prepare?(): void | Promise<void>;   // setup eager (Sentry.init)
  send(event: TelemetryEvent): void | Promise<void>;
  flush?(): void | Promise<void>;
}
```

### Alur event

```mermaid
sequenceDiagram
  participant App as Kode aplikasi
  participant Facade as @komerce/telemetry/client
  participant Client as TelemetryClient
  participant P1 as Console provider
  participant P2 as Sentry provider

  App->>Facade: captureError(err)
  Facade->>Client: captureError(err)
  Client->>Client: build TelemetryEvent + sample/breadcrumb
  Client->>P1: send(event)
  Client->>P2: send(event)
```

- **`@komerce/telemetry/client`** — fan-out ke **semua** provider pada plan untuk runtime tersebut.
- **`@komerce/telemetry/client/sentry`** — hanya provider dengan `type: "sentry"`.

### Provider bawaan

| Type | Import | Peran |
|------|--------|-------|
| `console` | `@komerce/telemetry/providers/console` | Log ke `console.*` |
| `http` | `@komerce/telemetry/providers/http` | POST event ke URL |
| `callback` | `@komerce/telemetry/providers/callback` | Handler in-process |
| `sentry` | `@komerce/telemetry/providers/sentry/client` atau `/server` | Integrasi Sentry SDK |

Provider **tidak** di-export dari `@komerce/telemetry/setup` agar bundle setup tetap kecil — app meng-import subpath yang dipakai saja.

Panduan menambah provider baru: [ADDING_A_PROVIDER.md](./ADDING_A_PROVIDER.md).

---

## Adapter (Platform)

Dalam kode, adapter disebut **`TelemetryPlatform`**. Adapter menjawab: *bagaimana framework aplikasi menyuntikkan telemetry ke UI, error boundary, dan dependency injection?*

### Interface

```ts
interface TelemetryPlatform<TModule> {
  readonly id: TelemetryPlatformId;   // "react-router" | "vue3" | "nuxt" | "browser" | …
  readonly defaultSsr?: boolean;        // default untuk opsi ssr di createTelemetry
  buildModule(ctx: PlatformBuildContext<TModule>): TModule;
}
```

`PlatformBuildContext` berisi:

- `plan` — `TelemetryPlan` dari `createTelemetry`
- `getClient()` / `getServer()` — instance setelah init (bisa `undefined` sebelum init)

### Pola umum `buildModule`

Hampir semua adapter:

1. Memanggil **`createModuleShell(ctx)`** — shell DI generik:
   - Parse schema injeksi (`clientKey`, `serverKey`)
   - `getClient()` / `getServer()` / `resolve(token)` sinkron dengan instance runtime
2. Menambahkan **binding framework** — hook, plugin, atau helper khusus framework.

Contoh minimal (Vue 3):

```ts
export const vue3: TelemetryPlatform<Vue3TelemetryModule> = {
  id: "vue3",
  buildModule(ctx) {
    return attachVue3Bindings(createModuleShell(ctx));
  },
};
```

Contoh lebih kaya (React Router) — menambah helper SSR:

```ts
export const reactRouter: TelemetryPlatform<ReactRouterTelemetryModule> = {
  id: "react-router",
  defaultSsr: true,
  buildModule(ctx) {
    const shell = createModuleShell(ctx);
    return {
      ...attachReactBindings(shell),
      runWithReactRouterRequest: (request, fn, mapContext) => { … },
      reportServerError: (error, routeCtx) => { … },
    };
  },
};
```

### Dua peran adapter

| Peran | Contoh | Kapan dipakai |
|-------|--------|----------------|
| **Modul DI** | `useTelemetry()`, `getClient()`, token injeksi | Di dalam komponen setelah `Provider` / plugin terpasang |
| **Komponen & helper UI** | `RouteErrorReporter`, `installVue3Telemetry`, `onHydrationError` | Di route error boundary, entry SSR, bootstrap Vue |

Komponen UI adapter menerima **`client` secara eksplisit** — tidak mengandalkan global tersembunyi:

```tsx
<RouteErrorReporter client={init.api} />
```

### Adapter vs provider

| | Provider | Adapter |
|---|----------|---------|
| **Tujuan** | Mengirim event ke backend | Menangkap error framework & menyediakan DI |
| **Di config** | `providers: [Console(), Sentry()]` | `platform: reactRouter` |
| **Import** | `@komerce/telemetry/providers/*` | `@komerce/telemetry/adapter/*` |
| **Default** | `Console()` jika kosong | `browser` (generic, tanpa framework) |

Adapter **tidak** menggantikan provider — ia mem-*route* error framework ke `TelemetryClient.captureError()` / `captureRouteError()`, yang kemudian di-fan-out ke semua provider.

### Subpath adapter

| Import | Platform `id` | Catatan |
|--------|---------------|---------|
| `@komerce/telemetry/adapter/react-router` | `react-router` | `RouteErrorReporter`, SSR request scope |
| `@komerce/telemetry/adapter/vue3` | `vue3` | `installVue3Telemetry`, Vue `errorHandler` |
| `@komerce/telemetry/adapter/vue2` | `vue2` | Vue 2 equivalent |
| `@komerce/telemetry/adapter/nuxt` | `nuxt` | Plugin Nuxt + Vue 3 |
| `@komerce/telemetry/adapter/angular` | `angular` | Provider/injector Angular |
| *(omit `platform`)* | `browser` | SPA generik, modul DI saja |

---

## Cara ketiganya bekerja bersama

### 1. Config (satu file, build time)

```ts
// telemetry.config.ts
import { createTelemetry } from "@komerce/telemetry/setup";
import { reactRouter } from "@komerce/telemetry/adapter/react-router";
import { Console } from "@komerce/telemetry/providers/console";
import { Sentry } from "@komerce/telemetry/providers/sentry/client";
import "@komerce/telemetry/providers/sentry/react-router"; // side-effect: init extensions

export const telemetry = createTelemetry({
  appId: "shop",
  platform: reactRouter,                    // ← adapter
  runtime: "client",
  providers: [Console(), Sentry({ … })],    // ← providers
  ssr: true,
});
```

### 2. Entry (runtime, eksplisit)

```ts
// entry.client.ts
const init = await telemetry.initClient();
init.listenUnhandledErrors();
bindClient(init.api);
```

### 3. Framework wiring (adapter)

```tsx
// RootErrorBoundary.tsx
import { RouteErrorReporter } from "@komerce/telemetry/react-router/adapter";
import { init } from "../entry.client";

export function ErrorBoundary() {
  return <RouteErrorReporter client={init.api} />;
}
```

### 4. Feature code (facade → client → providers)

```ts
import { captureError } from "@komerce/telemetry/client";
captureError(new Error("checkout failed"));
// → TelemetryClient → Console.send + Sentry.send
```

### Diagram lengkap

```mermaid
flowchart LR
  subgraph setup
    A["adapter/*\n(platform)"]
    B["providers/*\n(definitions + plugins)"]
    C["createTelemetry"]
    A --> C
    B --> C
    C --> P["TelemetryPlan"]
  end

  subgraph runtime
    P --> IC["initClient()"]
    P --> IS["initServer()"]
    IC --> TC["TelemetryClient\n+ TelemetryProviders"]
    IS --> TS["TelemetryClient\n+ TelemetryProviders"]
    P --> BM["platform.buildModule()"]
    IC --> BM
    IS --> BM
    BM --> MOD["telemetry.module"]
  end

  subgraph usage
    MOD --> UI["Adapter UI / DI"]
    TC --> FAC["bindClient → /client"]
    UI --> TC
    FAC --> APP["Aplikasi"]
    APP --> TC
    TC --> OUT["Provider.send → backends"]
  end
```

---

## Referensi kode

| Topik | File utama |
|-------|------------|
| `createTelemetry` | `src/setup/create.ts` |
| Build plan | `src/setup/plan.ts` |
| Runtime dari plan | `src/setup/create-runtime.ts` |
| Module shell DI | `src/setup/module-shell.ts` |
| Tipe platform | `src/platforms/types.ts` |
| Tipe provider definition | `src/providers/types.ts` |
| Resolve definitions | `src/providers/resolve-definitions.ts` |
| Plugin registry | `src/providers/plugins/registry.ts` |
| TelemetryClient + fan-out | `src/core/client.ts` |
| React Router adapter | `src/adapters/react-router.tsx` |
| Contoh config | `examples/react-router-ssr/*/telemetry.config.ts` |

## Bacaan lanjutan

- [FLOW.md](./FLOW.md) — pipeline bootstrap end-to-end (English)
- [ADDING_A_PROVIDER.md](./ADDING_A_PROVIDER.md) — menambah provider baru
- [README.md](../README.md) — quick start per framework
