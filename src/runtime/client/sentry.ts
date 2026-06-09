/**
 * Client runtime scoped to the Sentry provider only.
 * Requires `bindClient(init.api)` from `createTelemetry` → `initClient()` first.
 */
import { getClient } from "../client.js";
import { createSentryRuntimeFacade } from "../sentry-facade.js";

const sentry = createSentryRuntimeFacade(getClient);

export const log = sentry.log;
export const captureError = sentry.captureError;
export const captureUnhandledRejection = sentry.captureUnhandledRejection;
export const captureRouteError = sentry.captureRouteError;
export const captureMessage = sentry.captureMessage;
export const captureCustom = sentry.captureCustom;
export const addBreadcrumb = sentry.addBreadcrumb;
export const flush = sentry.flush;
