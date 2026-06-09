import { ensureSentryInitialized } from "./create.js";
import { isSentryLibraryMode } from "../features.js";
import type { SentryClientRegistry } from "../registry.js";
import type { SentryProviderConfig } from "../schema.js";

/** Eager Sentry.init for server runtime. */
export async function prepareSentryProvider(
  config: SentryProviderConfig,
  registry: SentryClientRegistry,
): Promise<void> {
  if (config.enabled === false || isSentryLibraryMode(config.features)) return;
  await ensureSentryInitialized(config, registry);
}
