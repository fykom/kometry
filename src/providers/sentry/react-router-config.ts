import type { SentryProviderConfig } from "./schema.js";

let libraryModeSentryConfig: SentryProviderConfig | null = null;

export function registerReactRouterLibrarySentryConfig(
  config: SentryProviderConfig,
): void {
  libraryModeSentryConfig = config;
}

export function getReactRouterLibrarySentryConfig(): SentryProviderConfig | null {
  return libraryModeSentryConfig;
}
