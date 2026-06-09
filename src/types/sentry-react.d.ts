declare module "@sentry/react" {
  export function reactRouterV7BrowserTracingIntegration(
    options: Record<string, unknown>,
  ): unknown;
}

declare module "@sentry/react-router" {
  export function reactRouterTracingIntegration(
    options?: Record<string, unknown>,
  ): unknown & { clientInstrumentation?: unknown };
  export function createSentryServerInstrumentation(): unknown;
}
