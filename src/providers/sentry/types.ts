export interface SentryCaptureContext {
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
  contexts?: Record<string, Record<string, unknown>>;
  level?: "fatal" | "error" | "warning" | "info" | "debug";
}

export interface SentryLogger {
  trace?(message: string, attributes?: Record<string, unknown>): void;
  debug?(message: string, attributes?: Record<string, unknown>): void;
  info?(message: string, attributes?: Record<string, unknown>): void;
  warn?(message: string, attributes?: Record<string, unknown>): void;
  error?(message: string, attributes?: Record<string, unknown>): void;
  fatal?(message: string, attributes?: Record<string, unknown>): void;
}

/** Minimal Sentry SDK surface */
export interface SentryLike {
  init?(options: Record<string, unknown>): void;
  captureException(exception: unknown, context?: SentryCaptureContext): string;
  captureMessage?(
    message: string,
    context?: { level?: SentryCaptureContext["level"]; extra?: Record<string, unknown> },
  ): string;
  addBreadcrumb?(breadcrumb: SentryBreadcrumb): void;
  getClient?(): { getOptions(): { dsn?: string } } | undefined;
  logger?: SentryLogger;
}

export interface SentryBreadcrumb {
  category?: string;
  message: string;
  level?: string;
  data?: Record<string, unknown>;
  timestamp?: number;
}
