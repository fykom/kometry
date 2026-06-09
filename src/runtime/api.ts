import type { TelemetryClient } from "../core/client.js";

/**
 * Bound client/server API surface used by `@komerce/telemetry/client` and `/server` facades.
 * Call `bindClient` / `bindServer` from entry after `createTelemetry().initClient()` / `initServer()`.
 */
export type TelemetryRuntimeAPI = TelemetryClient;
