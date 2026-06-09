export {
  TELEMETRY_CLIENT_KEY,
  TELEMETRY_SERVER_KEY,
  TELEMETRY_CLIENT_TOKEN,
  TELEMETRY_SERVER_TOKEN,
  type TelemetryTokenKey,
} from "./tokens.js";

export {
  createModuleFromRegistry,
  type TelemetryModule,
  type TelemetryTokens,
} from "./define-module.js";

export type { TelemetryBindingsSource } from "./bindings-source.js";

export { mergeTelemetryConfig } from "./merge-config.js";
export {
  createFrameworkDiBinding,
  createFrameworkDiBindingFromSchema,
  type FrameworkDiBinding,
  type AngularDiProviderDescriptor,
  type ReactDiBinding,
  type VueDiBinding,
  type NuxtDiBinding,
} from "./framework-bindings.js";

export {
  parseTelemetryDiSchema,
  type TelemetryDiConfig,
  type TelemetryDiInput,
  type TelemetryFrameworkAdapter,
  type TelemetryInjection,
  type TelemetryInjectionScope,
} from "../schema/di.js";
