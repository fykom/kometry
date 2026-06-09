import type { TelemetryEvent } from "../core/types.js";
import type { ProviderConfig } from "../schema/provider.js";
import type { SentryClientRegistry } from "./sentry/registry.js";
import { registerCallbackProvider } from "./callback/index.js";

export interface ProviderInjectionContext {
  sentryRegistry: SentryClientRegistry;
  registerCallback: typeof registerCallbackProvider;
}

/** Monitoring backend — inject deps then resolve to schema config (like `TelemetryPlatform`) */
export interface TelemetryProviderDefinition {
  readonly id: string;
  readonly type: ProviderConfig["type"];
  toProviderConfig(): ProviderConfig;
  /** Register handlers / SDK clients before telemetry clients are created */
  inject?(ctx: ProviderInjectionContext): void;
}

export type TelemetryEventHandler = (event: TelemetryEvent) => void;
