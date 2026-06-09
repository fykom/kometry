import { createSentryProvider } from "./create.js";
import type { ProviderConfig } from "../../../schema/provider.js";
import type { TelemetryProviderDefinition } from "../../types.js";
import {
  normalizeServerSentryDefinition,
  type SentrySharedInput,
} from "../definition-input.js";
import { registerSentryServerPlugin } from "../register-plugin.js";

registerSentryServerPlugin(createSentryProvider);

export type { SentryRuntimeSettings, SentryInject } from "../definition-input.js";

export type SentryDefinitionInput = SentrySharedInput;

export interface SentryProviderDefinition extends TelemetryProviderDefinition {
  toProviderConfigs(): ProviderConfig[];
}

export function Sentry(config: SentryDefinitionInput): SentryProviderDefinition {
  const { inject, configs } = normalizeServerSentryDefinition(config);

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
      if (inject.server) ctx.sentryRegistry.register(inject.server, "server");
    },
  };
}
