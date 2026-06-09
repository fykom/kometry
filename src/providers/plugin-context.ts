import type { TelemetryRuntime } from "../core/types.js";
import type { SentryClientRegistry } from "./sentry/registry.js";

export interface ProviderCreateContext {
  readonly runtime: TelemetryRuntime;
  readonly sentryRegistry: SentryClientRegistry;
}
