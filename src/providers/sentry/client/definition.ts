import { isSentryLibraryMode } from "../features.js";
import { createSentryProvider } from "./create.js";
import type { ProviderConfig } from "../../../schema/provider.js";
import type { TelemetryProviderDefinition } from "../../types.js";
import { registerReactRouterLibrarySentryConfig } from "../react-router-config.js";
import {
  normalizeClientSentryDefinition,
  type SentrySharedInput,
} from "../definition-input.js";
import { registerSentryClientPlugin } from "../register-plugin.js";

registerSentryClientPlugin(createSentryProvider);

export type { SentryRuntimeSettings, SentryInject } from "../definition-input.js";

export type SentryDefinitionInput = SentrySharedInput;

export interface SentryProviderDefinition extends TelemetryProviderDefinition {
  toProviderConfigs(): ProviderConfig[];
}

export function Sentry(config: SentryDefinitionInput): SentryProviderDefinition {
  const { inject, configs, libraryConfig } = normalizeClientSentryDefinition(config);

  return {
    id: config.id ?? "sentry",
    type: "sentry",
    toProviderConfig() {
      return configs[0]!;
    },
    toProviderConfigs() {
      return configs;
    },
    inject(ctx) {
      if (inject.client) ctx.sentryRegistry.register(inject.client, "client");
      if (libraryConfig && isSentryLibraryMode(libraryConfig.features)) {
        registerReactRouterLibrarySentryConfig(libraryConfig);
      }
    },
  };
}
