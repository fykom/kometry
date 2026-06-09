export {
  createTelemetry,
  type CreateTelemetryInput,
  type TelemetryHandle,
  type ClientInitResult,
  type ServerInitResult,
} from "./create.js";

export type { TelemetryInitResult } from "./init-result.js";

export type { TelemetryModule, TelemetryTokens } from "../di/define-module.js";
export type { TelemetryModuleInput, SetupTelemetryInput } from "./normalize.js";
export type {
  TelemetryProviderDefinition,
  ProviderInjectionContext,
  TelemetryEventHandler,
} from "../providers/types.js";
export type { TelemetryPlatform, TelemetryPlatformId } from "../platforms/types.js";

/**
 * Providers — import only what you use:
 * - `@komerce/telemetry/providers/console` → `Console`
 * - `@komerce/telemetry/providers/http` → `Http`
 * - `@komerce/telemetry/providers/callback` → `Callback`
 * - `@komerce/telemetry/providers/sentry/client` | `/server` → `Sentry`
 *
 * Adapters — platform objects for `createTelemetry({ platform })`:
 * - `@komerce/telemetry/adapter/vue2` → `vue2`
 * - `@komerce/telemetry/adapter/vue3` → `vue3`
 * - `@komerce/telemetry/adapter/react-router` → `reactRouter`
 */

export {
  parseSetupTelemetry,
  type TelemetryModuleConfig,
  type SetupTelemetryConfig,
} from "./schema.js";
