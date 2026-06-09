import { useEffect, type ReactNode } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";
import type { TelemetryClient } from "../core/client.js";
import {
  requestContextFromFetch,
  runWithRequestContext,
} from "../core/request-context.js";
import type { RequestContext } from "../core/types.js";
import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryPlatform } from "../platforms/types.js";
import { createModuleShell } from "../setup/module-shell.js";
import type { PlatformBuildContext } from "../setup/platform-context.js";
import {
  attachReactBindings,
  type ReactTelemetryBindings,
} from "./react-di.js";
import {
  TelemetryErrorBoundary,
  withTelemetryErrorBoundary,
  type TelemetryErrorBoundaryProps,
} from "./react.js";

export type { TelemetryErrorBoundaryProps };
export { TelemetryErrorBoundary, withTelemetryErrorBoundary };

export interface RouteErrorReporterProps {
  client: TelemetryClient;
  routeId?: string;
  fallback?: ReactNode;
}

export type HydrationErrorHandler = (error: unknown, ...args: unknown[]) => void;

export interface HydrationErrorOptions {
  client: TelemetryClient;
  routeId?: string;
  next?: HydrationErrorHandler;
}

/** Place in route `ErrorBoundary` export (client-side; React Router framework mode) */
export function RouteErrorReporter({
  client,
  routeId,
  fallback = null,
}: RouteErrorReporterProps): ReactNode {
  const error = useRouteError();

  useEffect(() => {
    if (error == null) return;

    const route =
      typeof window !== "undefined" ? window.location.pathname : undefined;

    if (isRouteErrorResponse(error)) {
      const message = error.statusText || `HTTP ${error.status}`;
      client.captureRouteError(new Error(message), { routeId, route }, {
        metadata: { status: error.status, data: error.data },
      });
      return;
    }

    if (error instanceof Error) {
      client.captureRouteError(error, { routeId, route });
      return;
    }

    client.captureRouteError(
      new Error(typeof error === "string" ? error : "Route error"),
      { routeId, route },
      { metadata: { raw: error } },
    );
  }, [client, error, routeId]);

  return fallback;
}

/**
 * Create a lightweight `HydratedRouter onError` handler.
 */
export function onHydrationError(options: HydrationErrorOptions): HydrationErrorHandler {
  const { client, routeId, next } = options;

  return (error, ...args) => {
    client.captureRouteError(
      error instanceof Error ? error : new Error("Hydration error"),
      {
        routeId,
        route: typeof window !== "undefined" ? window.location.pathname : undefined,
      },
      {
        framework: "react-router",
        metadata: {
          source: "react-router:hydrated-router:onError",
          ...(error instanceof Error ? {} : { raw: error }),
        },
      },
    );
    next?.(error, ...args);
  };
}

/** Report loader/action/render errors on the server */
export function reportReactRouterServerError(
  error: unknown,
  context: { routeId?: string; route?: string },
  client: TelemetryClient,
): void {
  client.captureRouteError(error, context, {
    framework: "react-router",
    handled: false,
    metadata: { source: "react-router:server" },
  });
}

export interface RunWithReactRouterRequestOptions {
  client: TelemetryClient;
  mapContext?: (request: Request) => RequestContext;
}

/** Scope SSR request context for downstream telemetry (use in entry.server / handleRequest) */
export function runWithReactRouterRequest<T>(
  request: Request,
  fn: () => T,
  options: RunWithReactRouterRequestOptions,
): T {
  const ctx = options.mapContext?.(request) ?? requestContextFromFetch(request);
  options.client.setRequestContext(ctx);
  return runWithRequestContext(ctx, fn);
}

export interface ReactRouterTelemetryModule
  extends TelemetryModule,
    ReactTelemetryBindings {
  runWithReactRouterRequest: <T>(
    request: Request,
    fn: () => T,
    mapContext?: (request: Request) => RequestContext,
  ) => T;
  reportServerError: (
    error: unknown,
    ctx: { routeId?: string; route?: string },
  ) => void;
}

export const reactRouter: TelemetryPlatform<ReactRouterTelemetryModule> = {
  id: "react-router",
  defaultSsr: true,
  buildModule(ctx: PlatformBuildContext<ReactRouterTelemetryModule>) {
    const shell = createModuleShell(ctx);
    const base = attachReactBindings(shell);

    return {
      ...base,
      runWithReactRouterRequest: (request, fn, mapContext) => {
        const server = shell.getServer();
        if (!server) {
          throw new Error(
            "[telemetry] runWithReactRouterRequest requires initServer() first.",
          );
        }
        const options: RunWithReactRouterRequestOptions = { client: server, mapContext };
        return runWithReactRouterRequest(request, fn, options);
      },
      reportServerError: (error, routeCtx) => {
        const server = shell.getServer();
        if (!server) {
          throw new Error(
            "[telemetry] reportServerError requires initServer() first.",
          );
        }
        reportReactRouterServerError(error, routeCtx, server);
      },
    };
  },
};

export { TELEMETRY_CLIENT_KEY, TELEMETRY_SERVER_KEY } from "../di/tokens.js";
