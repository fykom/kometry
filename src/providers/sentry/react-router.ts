import type { SentryReactRouterOptions } from "./features.js";

export interface ReactRouterTracingHooks {
  useEffect: (effect: () => void | (() => void), deps?: unknown[]) => void;
  useLocation: () => unknown;
  useNavigationType: () => unknown;
  matchRoutes: (...args: unknown[]) => unknown;
  createRoutesFromChildren?: (...args: unknown[]) => unknown;
}

type IntegrationFactory = (options?: Record<string, unknown>) => unknown;

export interface ReactRouterFrameworkTracingHandle {
  clientInstrumentation?: unknown;
}

let frameworkTracing: ReactRouterFrameworkTracingHandle | null = null;
let libraryHooks: ReactRouterTracingHooks | null = null;

export function registerReactRouterLibraryTracingHooks(
  hooks: ReactRouterTracingHooks,
): void {
  libraryHooks = hooks;
}

export function getReactRouterLibraryTracingHooks(): ReactRouterTracingHooks | null {
  return libraryHooks;
}

export function getReactRouterFrameworkTracing(): ReactRouterFrameworkTracingHandle | null {
  return frameworkTracing;
}

export function getReactRouterSentryHydrationInstrumentations(): unknown[] {
  const clientInstrumentation =
    frameworkTracing?.clientInstrumentation;
  return clientInstrumentation ? [clientInstrumentation] : [];
}

export function getReactRouterSentryHydrationProps(): {
  instrumentations: unknown[];
} {
  return {
    instrumentations: getReactRouterSentryHydrationInstrumentations(),
  };
}

export async function loadFrameworkReactRouterTracingIntegration(
  options: SentryReactRouterOptions,
): Promise<unknown | undefined> {
  try {
    const mod = (await import("@sentry/react-router")) as Record<string, unknown>;
    const factory = mod.reactRouterTracingIntegration;
    if (typeof factory !== "function") return undefined;

    const integration = (factory as IntegrationFactory)({
      useInstrumentationAPI: options.useInstrumentationAPI ?? true,
    });

    if (
      integration &&
      typeof integration === "object" &&
      "clientInstrumentation" in integration
    ) {
      frameworkTracing = integration as ReactRouterFrameworkTracingHandle;
    } else {
      frameworkTracing = null;
    }

    return integration;
  } catch {
    console.warn(
      "[telemetry] React Router framework tracing requires @sentry/react-router.",
    );
    return undefined;
  }
}

export async function loadLibraryReactRouterTracingIntegration(): Promise<
  unknown | undefined
> {
  const hooks = libraryHooks;
  if (!hooks) return undefined;

  try {
    const mod = (await import("@sentry/react")) as Record<string, unknown>;
    const factory = mod.reactRouterV7BrowserTracingIntegration;
    if (typeof factory !== "function") return undefined;

    return (factory as IntegrationFactory)({
      useEffect: hooks.useEffect,
      useLocation: hooks.useLocation,
      useNavigationType: hooks.useNavigationType,
      matchRoutes: hooks.matchRoutes,
      ...(hooks.createRoutesFromChildren
        ? { createRoutesFromChildren: hooks.createRoutesFromChildren }
        : {}),
    });
  } catch {
    console.warn(
      "[telemetry] React Router library tracing requires @sentry/react.",
    );
    return undefined;
  }
}

export async function exportReactRouterSentryServerInstrumentations(): Promise<
  unknown[]
> {
  try {
    const mod = (await import("@sentry/react-router")) as Record<string, unknown>;
    const create = mod.createSentryServerInstrumentation;
    if (typeof create === "function") {
      const instrumentation = (create as () => unknown)();
      return instrumentation ? [instrumentation] : [];
    }
  } catch {
  }
  console.warn(
    "[telemetry] Server React Router instrumentations require @sentry/react-router.",
  );
  return [];
}
