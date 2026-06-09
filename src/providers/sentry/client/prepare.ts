import { ensureSentryInitialized } from "./create.js";
import { isSentryLibraryMode, resolveReactRouterOptions } from "../features.js";
import { getReactRouterSentryLoaders } from "../react-router-registry.js";
import type { SentryClientRegistry } from "../registry.js";
import type { SentryProviderConfig } from "../schema.js";

/** Eager Sentry.init for framework / default modes (library mode defers to initLibrarySentry). */
export async function prepareSentryProvider(
  config: SentryProviderConfig,
  registry: SentryClientRegistry,
): Promise<void> {
  if (config.enabled === false || isSentryLibraryMode(config.features)) return;

  const rr = resolveReactRouterOptions(config.features?.reactRouter);
  const loaders = getReactRouterSentryLoaders();
  if (rr?.mode === "framework" && loaders) {
    await loaders.loadFrameworkReactRouterTracingIntegration(rr);
  }

  await ensureSentryInitialized(config, registry);
}
