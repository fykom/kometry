import type { SentryProviderConfig } from "./schema.js";
import type {
  TelemetryBreadcrumb,
  TelemetryEvent,
  TelemetryLevel,
} from "../../core/types.js";
import { isErrorEventKind, isLogEventKind } from "../../core/types.js";
import type { SentryCaptureContext, SentryLike } from "./types.js";

function eventToError(event: TelemetryEvent): Error {
  const payload = event.error ?? { name: "Error", message: event.message ?? "Unknown" };
  const err = new Error(payload.message);
  err.name = payload.name;
  if (payload.stack) err.stack = payload.stack;
  return err;
}

function resolveErrorLevel(
  event: TelemetryEvent,
  override?: SentryCaptureContext["level"],
): SentryCaptureContext["level"] {
  if (override) return override;
  switch (event.kind) {
    case "unhandled_rejection":
    case "route_error":
      return "error";
    case "resource_error":
      return "warning";
    case "custom":
      return "info";
    default:
      return event.handled ? "warning" : "error";
  }
}

function telemetryLevelToSentryMessageLevel(
  level: TelemetryLevel | undefined,
): SentryCaptureContext["level"] {
  if (!level) return "info";
  if (level === "warn") return "warning";
  if (level === "trace") return "debug";
  return level;
}

function breadcrumbLevel(level?: TelemetryLevel): string | undefined {
  if (!level) return undefined;
  if (level === "warn") return "warning";
  if (level === "trace") return "debug";
  return level;
}

export function applySentryBreadcrumbs(
  Sentry: SentryLike,
  breadcrumbs: TelemetryBreadcrumb[] | undefined,
): void {
  if (!breadcrumbs?.length || !Sentry.addBreadcrumb) return;

  for (const crumb of breadcrumbs) {
    Sentry.addBreadcrumb({
      category: crumb.category,
      message: crumb.message,
      level: breadcrumbLevel(crumb.level),
      data: crumb.data,
      timestamp: Date.parse(crumb.timestamp) / 1000 || undefined,
    });
  }
}

function baseSentryContext(event: TelemetryEvent): SentryCaptureContext {
  return {
    tags: {
      telemetry_kind: event.kind,
      telemetry_framework: event.framework,
      telemetry_runtime: event.runtime,
      app_id: event.context.appId,
      ...(event.context.environment
        ? { environment: event.context.environment }
        : {}),
      ...(event.context.tags ?? {}),
    },
    extra: {
      telemetry_id: event.id,
      component_stack: event.componentStack,
      route_id: event.routeId,
      handled: event.handled,
      metadata: event.metadata,
      attributes: event.attributes,
      session_id: event.context.sessionId,
      user_id: event.context.userId,
    },
    contexts: {
      telemetry: {
        timestamp: event.timestamp,
        route: event.context.route,
        url: event.context.url,
        release: event.context.release,
        runtime: event.runtime,
      },
    },
  };
}

export function sendTelemetryEventToSentry(
  Sentry: SentryLike,
  event: TelemetryEvent,
  config: SentryProviderConfig,
): void {
  if (isLogEventKind(event.kind)) {
    sendLogEventToSentry(Sentry, event);
    return;
  }

  if (isErrorEventKind(event.kind) || event.kind === "resource_error") {
    applySentryBreadcrumbs(Sentry, event.breadcrumbs);
    Sentry.captureException(eventToError(event), {
      ...baseSentryContext(event),
      level: resolveErrorLevel(event, config.level),
    });
    return;
  }
}

function sendLogEventToSentry(Sentry: SentryLike, event: TelemetryEvent): void {
  const message = event.message ?? "";
  const level = event.level ?? "info";
  const attributes = event.attributes as Record<string, unknown> | undefined;

  const logger = Sentry.logger;
  const fn = logger?.[level];
  if (typeof fn === "function") {
    fn.call(logger, message, attributes);
    return;
  }

  if (event.kind === "message" || event.kind === "custom") {
    Sentry.captureMessage?.(message, {
      level: telemetryLevelToSentryMessageLevel(level),
      extra: attributes,
    });
    return;
  }

  Sentry.captureMessage?.(message, {
    level: telemetryLevelToSentryMessageLevel(level),
    extra: attributes,
  });
}
