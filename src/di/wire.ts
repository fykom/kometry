import type { TelemetryBindingsSource } from "./bindings-source.js";
import { installVue2Telemetry } from "../adapters/vue2.js";
import { installVue3Telemetry } from "../adapters/vue3.js";
import type { Vue2Constructor } from "../adapters/vue2.js";
import type { Vue3AppLike } from "../adapters/vue3.js";

export interface WireVueOptions {
  app: Vue3AppLike;
  Vue?: Vue2Constructor;
  runtime?: "client" | "server";
}

export function installVueDiWiring(
  registry: TelemetryBindingsSource,
  { app, Vue, runtime = "client" }: WireVueOptions,
): void {
  const client =
    runtime === "server" ? registry.getServer() : registry.getClient();
  if (!client) return;

  if (Vue) {
    installVue2Telemetry({ Vue, client, runtime });
    return;
  }
  installVue3Telemetry({ app, client, runtime });
}

export function installReactDiWiring(_registry: TelemetryBindingsSource): void {
  // React uses TelemetryErrorBoundary inside TelemetryProvider
}
