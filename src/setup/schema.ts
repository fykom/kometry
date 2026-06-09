import {
  parseTelemetryDiSchema,
  type TelemetryDiInput,
  type TelemetryInjection,
} from "../schema/di.js";
import { parseProviderConfigs } from "../schema/provider.js";
import type { ProviderConfig } from "../schema/provider.js";
import type { TelemetryRuntimeInput } from "../schema/runtime.js";
import {
  assertBoolean,
  assertNonEmptyString,
  assertOptionalString,
  assertSampleRate,
  parseRuntimeInput,
  schemaError,
} from "../schema/validate.js";

export interface TelemetryModuleConfig {
  appId: string;
  environment?: "development" | "staging" | "production";
  release?: string;
  sampleRate?: number;
  captureGlobalErrors?: boolean;
  providers?: ProviderConfig[];
  runtime?: TelemetryRuntimeInput;
  ssr?: boolean;
  injection?: Partial<TelemetryInjection>;
  context?: {
    userId?: string;
    sessionId?: string;
    route?: string;
    tags?: Record<string, string>;
    extra?: Record<string, unknown>;
  };
  client?: {
    providers?: ProviderConfig[];
    sampleRate?: number;
    captureGlobalErrors?: boolean;
  };
  server?: {
    providers?: ProviderConfig[];
    sampleRate?: number;
    captureGlobalErrors?: boolean;
  };
}

export type SetupTelemetryConfig = TelemetryModuleConfig | TelemetryDiInput;

function isFlatModuleConfig(input: unknown): input is TelemetryModuleConfig {
  return (
    typeof input === "object" &&
    input !== null &&
    "appId" in input &&
    !("config" in input)
  );
}

function parseFlatModule(input: TelemetryModuleConfig): TelemetryDiInput {
  return {
    framework: "generic",
    config: {
      appId: assertNonEmptyString(input.appId, "appId"),
      environment: input.environment,
      release: assertOptionalString(input.release, "release"),
      sampleRate: assertSampleRate(input.sampleRate, "sampleRate"),
      captureGlobalErrors: assertBoolean(input.captureGlobalErrors, "captureGlobalErrors"),
      providers: input.providers ? parseProviderConfigs(input.providers) : undefined,
      context: input.context,
      runtime: input.runtime ? parseRuntimeInput(input.runtime) : undefined,
    },
    client: input.client
      ? {
          providers: input.client.providers
            ? parseProviderConfigs(input.client.providers)
            : undefined,
          sampleRate: assertSampleRate(input.client.sampleRate, "client.sampleRate"),
          captureGlobalErrors: assertBoolean(
            input.client.captureGlobalErrors,
            "client.captureGlobalErrors",
          ),
        }
      : undefined,
    server: input.server
      ? {
          providers: input.server.providers
            ? parseProviderConfigs(input.server.providers)
            : undefined,
          sampleRate: assertSampleRate(input.server.sampleRate, "server.sampleRate"),
          captureGlobalErrors: assertBoolean(
            input.server.captureGlobalErrors,
            "server.captureGlobalErrors",
          ),
        }
      : undefined,
    runtime: input.runtime ? parseRuntimeInput(input.runtime) : undefined,
    ssr: input.ssr ?? false,
    injection: input.injection,
  };
}

export function parseSetupTelemetry(input: unknown): TelemetryDiInput {
  if (typeof input !== "object" || input === null) {
    throw schemaError("setup config must be an object");
  }

  if (isFlatModuleConfig(input)) {
    return parseFlatModule(input);
  }

  return parseTelemetryDiSchema(input as TelemetryDiInput);
}
