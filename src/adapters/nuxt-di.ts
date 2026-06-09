import type { TelemetryModule } from "../di/define-module.js";
import { installVue3Telemetry } from "./vue3.js";
import { wireNuxtDiHooks, type NuxtAppLike } from "./nuxt.js";

export function createNuxtTelemetryPlugin(
  module: TelemetryModule,
  runtime: "client" | "server",
) {
  return (nuxtApp: NuxtAppLike) => {
    const client =
      runtime === "server" ? module.getServer() : module.getClient();
    if (!client) return;

    for (const [key, instance] of module.registry.getBindings()) {
      if (typeof key === "string") nuxtApp.provide?.(key, instance);
    }

    if (runtime === "client") {
      installVue3Telemetry({ client, app: nuxtApp.vueApp, runtime: "client" });
    }
    wireNuxtDiHooks(client, nuxtApp, runtime);
  };
}

export const createNuxtClientTelemetryPlugin = (module: TelemetryModule) =>
  createNuxtTelemetryPlugin(module, "client");

export const createNuxtServerTelemetryPlugin = (module: TelemetryModule) =>
  createNuxtTelemetryPlugin(module, "server");

export interface NuxtTelemetryBindings {
  createClientPlugin: () => ReturnType<typeof createNuxtClientTelemetryPlugin>;
  createServerPlugin: () => ReturnType<typeof createNuxtServerTelemetryPlugin>;
}

export function attachNuxtBindings<T extends TelemetryModule>(
  module: T,
): T & NuxtTelemetryBindings {
  return {
    ...module,
    createClientPlugin: () => createNuxtClientTelemetryPlugin(module),
    createServerPlugin: () => createNuxtServerTelemetryPlugin(module),
  };
}
