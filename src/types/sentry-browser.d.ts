declare module "@sentry/browser" {
  export function init(options: Record<string, unknown>): void;
  export function captureException(
    exception: unknown,
    captureContext?: Record<string, unknown>,
  ): string;
  export function captureMessage(
    message: string,
    captureContext?: Record<string, unknown>,
  ): string;
  export function getClient():
    | { getOptions(): { dsn?: string; enabled?: boolean } }
    | undefined;
  export function browserTracingIntegration(
    options?: Record<string, unknown>,
  ): unknown;
  export function replayIntegration(options?: Record<string, unknown>): unknown;
  export function browserProfilingIntegration(): unknown;
  export const logger: {
    trace(message: string, attributes?: Record<string, unknown>): void;
    debug(message: string, attributes?: Record<string, unknown>): void;
    info(message: string, attributes?: Record<string, unknown>): void;
    warn(message: string, attributes?: Record<string, unknown>): void;
    error(message: string, attributes?: Record<string, unknown>): void;
    fatal(message: string, attributes?: Record<string, unknown>): void;
  };
}

declare module "@sentry/profiling-node" {
  export function nodeProfilingIntegration(): unknown;
}
