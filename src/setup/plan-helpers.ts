import type { ProviderConfig } from "../schema/provider.js";

export function planHasSentryProvider(configs: ProviderConfig[]): boolean {
  return configs.some((p) => p.type === "sentry" && p.enabled !== false);
}

export function planUsesReactRouterSentry(
  platformId: string,
  configs: ProviderConfig[],
): boolean {
  return platformId === "react-router" && planHasSentryProvider(configs);
}
