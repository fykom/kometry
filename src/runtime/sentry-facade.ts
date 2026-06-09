import type { CaptureOptions } from "../core/types.js";
import type {
  TelemetryLevel,
  TelemetryMessageLevel,
  TelemetryProviderType,
} from "../core/types.js";
import type { TelemetryClient } from "../core/client.js";

export const SENTRY_PROVIDER: TelemetryProviderType = "sentry";

export function createSentryRuntimeFacade(getBound: () => TelemetryClient) {
  const provider = SENTRY_PROVIDER;

  return {
    log(
      level: TelemetryLevel,
      message: string,
      attributes?: Record<string, unknown>,
    ): void {
      getBound().logForProvider(provider, level, message, attributes);
    },

    captureError(error: unknown, options?: CaptureOptions): void {
      getBound().captureErrorForProvider(provider, error, options);
    },

    captureUnhandledRejection(reason: unknown, options?: CaptureOptions): void {
      getBound().captureUnhandledRejectionForProvider(provider, reason, options);
    },

    captureRouteError(
      error: unknown,
      routeContext: { routeId?: string; route?: string },
      options?: CaptureOptions,
    ): void {
      getBound().captureRouteErrorForProvider(provider, error, routeContext, options);
    },

    captureMessage(
      message: string,
      level?: TelemetryMessageLevel,
      extra?: Record<string, unknown>,
    ): void {
      getBound().captureMessageForProvider(provider, message, level, extra);
    },

    captureCustom(
      name: string,
      message: string,
      metadata?: Record<string, unknown>,
    ): void {
      getBound().captureCustomForProvider(provider, name, message, metadata);
    },

    addBreadcrumb(
      message: string,
      options?: {
        category?: string;
        level?: TelemetryLevel;
        data?: Record<string, unknown>;
      },
    ): void {
      getBound().addBreadcrumb(message, options);
    },

    flush(): Promise<void> {
      return getBound().flushForProvider(provider);
    },
  };
}
