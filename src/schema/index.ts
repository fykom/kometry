export {
  parseTelemetryConfig,
  type TelemetryConfig,
  type TelemetryConfigInput,
  type TelemetryContextConfig,
} from "./config.js";

export {
  parseProviderConfig,
  parseProviderConfigs,
  DEFAULT_CONSOLE_PROVIDER,
  type ProviderConfig,
  type ConsoleProviderConfig,
  type HttpProviderConfig,
  type CallbackProviderConfig,
} from "./provider.js";

export {
  type SentryProviderConfig,
  type SentryFeaturesConfig,
  type SentryTracingOptions,
  type SentryReplayOptions,
  type SentryProfilingOptions,
  type SentryLogsOptions,
  type SentryReactRouterOptions,
  parseSentryFeatures,
  parseSentryProviderConfig,
} from "../providers/sentry/schema.js";

export type { TelemetryEventJson } from "./event.js";

export {
  type TelemetryRuntimeInput,
  type TelemetryRuntimeMode,
} from "./runtime.js";

export {
  parseTelemetryDiSchema,
  type TelemetryDiConfig,
  type TelemetryDiInput,
  type TelemetryFrameworkAdapter,
  type TelemetryInjection,
  type TelemetryInjectionScope,
} from "./di.js";
