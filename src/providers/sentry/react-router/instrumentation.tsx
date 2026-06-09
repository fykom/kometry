import { useEffect, type ReactNode } from "react";
import {
  createRoutesFromChildren,
  matchRoutes,
  useLocation,
  useNavigationType,
} from "react-router";
import { ensureSentryInitialized } from "../client/create.js";
import { getReactRouterLibrarySentryConfig } from "../react-router-config.js";
import type { SentryClientRegistry } from "../registry.js";
import {
  registerReactRouterLibraryTracingHooks,
  type ReactRouterTracingHooks,
} from "../react-router.js";

/** Initialize Sentry with React Router v7 library tracing hooks (inside `<Router>`) */
export async function initReactRouterLibrarySentry(
  hooks?: ReactRouterTracingHooks,
  registry?: SentryClientRegistry,
): Promise<void> {
  const config = getReactRouterLibrarySentryConfig();
  if (!config) {
    console.warn(
      '[telemetry] No library-mode Sentry config. Use Sentry({ features: { reactRouter: { mode: "library" } } }).',
    );
    return;
  }

  if (hooks) {
    registerReactRouterLibraryTracingHooks(hooks);
  }

  if (!registry) {
    throw new Error(
      "[telemetry] initReactRouterLibrarySentry requires a SentryClientRegistry from init.extensions.sentry.reactRouter.initLibrarySentry or pass registry explicitly.",
    );
  }

  await ensureSentryInitialized(config, registry);
}

/**
 * Place inside `telemetry.module.Provider` / root route (library mode).
 * Defers Sentry.init until React Router hooks are available.
 */
export function ReactRouterSentryInstrumentation(): ReactNode {
  useEffect(() => {
    void initReactRouterLibrarySentry({
      useEffect,
      useLocation: useLocation as ReactRouterTracingHooks["useLocation"],
      useNavigationType:
        useNavigationType as ReactRouterTracingHooks["useNavigationType"],
      matchRoutes: matchRoutes as ReactRouterTracingHooks["matchRoutes"],
      createRoutesFromChildren:
        createRoutesFromChildren as ReactRouterTracingHooks["createRoutesFromChildren"],
    });
  }, []);

  return null;
}
