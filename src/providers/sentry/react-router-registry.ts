import type { SentryReactRouterOptions } from "./features.js";

export interface ReactRouterSentryLoaders {
  loadFrameworkReactRouterTracingIntegration: (
    options: SentryReactRouterOptions,
  ) => Promise<unknown | undefined>;
  loadLibraryReactRouterTracingIntegration: () => Promise<unknown | undefined>;
}

let loaders: ReactRouterSentryLoaders | undefined;

export function registerReactRouterSentryLoaders(
  next: ReactRouterSentryLoaders,
): void {
  loaders = next;
}

export function getReactRouterSentryLoaders(): ReactRouterSentryLoaders | undefined {
  return loaders;
}
