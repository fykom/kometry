/**
 * Root entry — prefer subpaths for tree-shaking:
 * - `@komerce/telemetry/setup` — createTelemetry
 * - `@komerce/telemetry/providers/{console,http,callback,sentry}` — providers
 * - `@komerce/telemetry/adapter/*` — platform objects
 * - `@komerce/telemetry/client` / `server` — runtime facades after bind
 */
export {
  createTelemetry,
  type CreateTelemetryInput,
  type TelemetryHandle,
  type ClientInitResult,
  type ServerInitResult,
  type TelemetryPlatform,
  type TelemetryPlatformId,
  type TelemetryProviderDefinition,
  type ProviderInjectionContext,
  type TelemetryEventHandler,
} from "./setup/index.js";

export type {
  TelemetryModule,
  TelemetryTokens,
} from "./di/define-module.js";

export {
  TELEMETRY_CLIENT_KEY,
  TELEMETRY_SERVER_KEY,
} from "./di/tokens.js";

export type {
  TelemetryEvent,
  TelemetryContext,
  TelemetryProvider,
  TelemetryFramework,
  TelemetryRuntime,
  CaptureOptions,
} from "./core/types.js";

export { DEFAULT_CONSOLE_PROVIDER } from "./schema/provider-core.js";
