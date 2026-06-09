import type { TelemetryProvider } from "../../core/types.js";
import type { ProviderCreateContext } from "../plugin-context.js";
import { registerProviderPlugin } from "../plugins/registry.js";
import type { SentryProviderConfig } from "./schema.js";

type SentryPluginCreator = (
  config: SentryProviderConfig,
  registry: ProviderCreateContext["sentryRegistry"],
) => TelemetryProvider;

let clientCreator: SentryPluginCreator | undefined;
let serverCreator: SentryPluginCreator | undefined;
let registered = false;

function ensureSentryPluginRegistered(): void {
  if (registered) return;
  registered = true;

  registerProviderPlugin("sentry", (config, runtime, ctx) => {
    const sentryConfig = config as SentryProviderConfig;
    if (runtime === "client") {
      if (!clientCreator) {
        throw new Error(
          '[telemetry] Sentry client plugin not loaded. Import @komerce/telemetry/providers/sentry/client.',
        );
      }
      return clientCreator(sentryConfig, ctx.sentryRegistry);
    }
    if (!serverCreator) {
      throw new Error(
        '[telemetry] Sentry server plugin not loaded. Import @komerce/telemetry/providers/sentry/server.',
      );
    }
    return serverCreator(sentryConfig, ctx.sentryRegistry);
  });
}

export function registerSentryClientPlugin(create: SentryPluginCreator): void {
  clientCreator = create;
  ensureSentryPluginRegistered();
}

export function registerSentryServerPlugin(create: SentryPluginCreator): void {
  serverCreator = create;
  ensureSentryPluginRegistered();
}
