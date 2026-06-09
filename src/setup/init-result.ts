import type { TelemetryRuntimeAPI } from "../runtime/api.js";
import type { TelemetryModule } from "../di/define-module.js";
import type {
  ReactRouterClientInitExtras,
  ReactRouterServerInitExtras,
} from "../providers/sentry/react-router/types.js";

export interface SentryClientInitExtensions {
  readonly reactRouter?: ReactRouterClientInitExtras;
}

export interface SentryServerInitExtensions {
  readonly reactRouter?: ReactRouterServerInitExtras;
}

export interface ClientInitExtensions {
  readonly sentry?: SentryClientInitExtensions;
}

export interface ServerInitExtensions {
  readonly sentry?: SentryServerInitExtensions;
}

export interface TelemetryInitResult<R extends "client" | "server"> {
  readonly runtime: R;
  readonly api: TelemetryRuntimeAPI;
  readonly module: TelemetryModule;
  readonly extensions: R extends "client" ? ClientInitExtensions : ServerInitExtensions;
  listenUnhandledErrors(): () => void;
  dispose(): void;
}

export type ClientInitResult = TelemetryInitResult<"client">;
export type ServerInitResult = TelemetryInitResult<"server">;
