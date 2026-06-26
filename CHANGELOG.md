# Changelog

## 0.4.2 - 2026-06-26

### Fixed

- Fix react router sentry integration, which can't detect @sentry/browser dependency in runtime

## 0.4.1 - 2026-06-09

### Changed

- Change package name from @komerce/telemetry to kometry
- Remove dependency @komerce/telemetry from package.json

## 0.4.0 — 2026-06-05

### Breaking

- **`@komerce/telemetry/providers/sentry` removed** — import `@komerce/telemetry/providers/sentry/client` (browser/SPA) or `/server` (Node/SSR server entry) instead.
- **`Sentry({ client, server })` in one import path removed** — use separate config modules per runtime (e.g. `telemetry.client.ts` + `telemetry.server.ts`) so each bundle only loads its graph.
- **Dual provider registration** — client and server entries register the `sentry` plugin via a shared dispatcher; never import both subpaths in the same browser bundle.

### Added

- Split Sentry implementation: `providers/sentry/client/*` (browser-only) and `providers/sentry/server/*` (Node-only), with `lazyImport` for all `@sentry/*` dynamic loads.
- Dual **CJS + ESM** builds (`require` + `import` conditions on `package.json` exports) for webpack 4 / Vue CLI consumers without manual aliases.
- Stricter `bundle-entry-smoke` — separate client/server forbidden patterns (`@sentry/node` vs `@sentry/browser`).

### Changed

- React Router library instrumentation imports `ensureSentryInitialized` from `client/create` only.

## 0.3.0 — 2026-06-05

### Breaking

- **Import split** — `createTelemetry` only from `@komerce/telemetry/setup`; `Console` from `@komerce/telemetry/providers/console`; platform objects (`vue2`, `vue3`, `reactRouter`, …) from `@komerce/telemetry/adapter/*`.
- **Removed setup subpaths** — `@komerce/telemetry/setup/vue2`, `/setup/vue3`, and `/setup/react-router` deleted. Use core `/setup` + adapter + provider imports.
- **`Console` no longer on `/setup` or package root** — import from `@komerce/telemetry/providers/console`.
- **`platforms/*` and shortcut exports removed** — use `@komerce/telemetry/adapter/*` (`vue2`, `reactRouter`, …). No `Vue2` / `ReactRouter` aliases.
- **Sentry React Router helpers moved** — import from `@komerce/telemetry/providers/sentry/react-router` instead of `@komerce/telemetry/providers/sentry`.
- **`init.reactRouter` removed** — use `init.extensions.sentry.reactRouter` (populated by `providers/sentry/react-router` contributor, not the RR adapter).
- **RR adapter no longer exports Sentry** — `ReactRouterSentryInstrumentation`, `initReactRouterLibrarySentry`, hydration helpers live under `providers/sentry/react-router`.

### Added

- Adapter platform exports: `vue2`, `vue3`, `reactRouter`, `nuxt`, `angular`, `react` on `@komerce/telemetry/adapter/*`.
- `vue2-di` — Vue 2 `createPlugin` / `inject` bindings (parity with Vue 3).
- `providers/init-extras/registry` — provider contributors merge into `init.extensions` centrally from `createTelemetry`.
- `@komerce/telemetry/providers/sentry/react-router` — RR Sentry loaders, init extras contributor, instrumentation component.
- `bundle-entry-smoke.mjs` — static graph checks for isolated adapter/setup entries.

### Changed

- `createTelemetry` is the single generic flow — no per-framework setup wrappers.
- Sentry `init` / `prepare` use an optional registry for RR tracing integrations (registered by `/providers/sentry/react-router`).

## 0.2.0 — 2026-06-04

### Breaking

- **`defineTelemetry` removed** — use `createTelemetry()` from `@komerce/telemetry/setup`, then `initClient()` / `initServer()` and `bindClient()` / `bindServer()` from runtime subpaths.
- **Setup exports** — `@komerce/telemetry/setup` exports `Console` only. Import `Http`, `Callback`, and `Sentry` from `@komerce/telemetry/providers/*` so unused providers are not pulled into config bundles.
- **Adapters require `client`** — `RouteErrorReporter`, `TelemetryErrorBoundary`, Vue/Angular installers, and `onHydrationError` no longer fall back to `getGlobalTelemetryClient()`.
- **`registerSentryClient()` removed** — inject SDK instances with `Sentry({ inject: { client, server } })` on the plan's `SentryClientRegistry`.
- **`initAndBindClient` / `initAndBindServer` removed** — call `initClient()` / `initServer()` and `bindClient` / `bindServer` explicitly.
- **`createTelemetry(input, runtimeOptions)` removed** — second-argument Sentry/handler injection; use provider definitions (`Sentry`, `Callback`) only.
- **Standalone Sentry helpers removed** — old `@komerce/telemetry/providers/sentry/client|server` bypassed `createTelemetry`; replaced by `@komerce/telemetry/client/sentry` and `/server/sentry` (same `bindClient` / `bindServer`, Sentry provider only).
- **Global telemetry registry removed** — `getGlobalTelemetryClient` / `setGlobalTelemetryClient`; **`initReactClientTelemetry` removed**.
- **`TelemetryProvider.start()` removed** — use optional `TelemetryProvider.prepare()`; Sentry runs eager init from `prepare()` during `initClient()` / `initServer()` (library mode still uses `init.reactRouter.initLibrarySentry`).
- **Legacy eager DI removed** — `defineTelemetryModule`, `createTelemetryRegistry`, and `@komerce/telemetry/legacy` export deleted (no in-repo consumers).

### Added

- `initClient()` / `initServer()` return `reactRouter` extras (`hydrationProps`, `initLibrarySentry`, `serverInstrumentations`).
- Provider plugin registry; per-plan `SentryClientRegistry`.
- Subpath exports: `./providers/http`, `./providers/callback`.
- Examples: `examples/react-router-ssr/`, runnable `examples/react-router-ssr/minimal-vite/`.
- CI workflow with `npm run test:bundle` and client runtime size budget.
- `CHANGELOG.md`, integration test for Sentry mock capture.
- HTTP provider **batching** (`maxSize` + `flushIntervalMs`); Playwright E2E for `minimal-vite` route errors.
- `docs/PUBLISH.md`, shop consumer template, PR migration template.
- `prepublishOnly`, `repository`, `publishConfig.provenance`; `test:bundle` includes setup slim smoke.

### Changed

- `@sentry/*` are optional **peerDependencies** (no longer bundled as direct dependencies).
- **`@komerce/telemetry/setup` slimmed** — default platform inlined; React Router init extras loaded only when the plan needs them; Sentry init lives in `providers/sentry` via `prepare()`.

## 0.1.0

Initial release.
