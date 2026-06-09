/**
 * Server runtime scoped to the Sentry provider only.
 * Requires `bindServer(init.api)` from `createTelemetry` → `initServer()` first.
 */
import { getServer } from "../server.js";
import { createSentryRuntimeFacade } from "../sentry-facade.js";

const sentry = createSentryRuntimeFacade(getServer);

export const log = sentry.log;
export const captureError = sentry.captureError;
export const captureUnhandledRejection = sentry.captureUnhandledRejection;
export const captureRouteError = sentry.captureRouteError;
export const captureMessage = sentry.captureMessage;
export const captureCustom = sentry.captureCustom;
export const addBreadcrumb = sentry.addBreadcrumb;
export const flush = sentry.flush;
