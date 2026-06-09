import type { TelemetryModule } from "../di/define-module.js";
import { installVue3Telemetry } from "./vue3.js";
import type { Vue3AppLike } from "./vue3.js";
import type { TelemetryClient } from "../core/client.js";

/** Vue 3 plugin — pass module from `createTelemetry` → `init.module` */
export function createVue3TelemetryPlugin(module: TelemetryModule) {
  return {
    install(app: Vue3AppLike) {
      for (const [key, client] of module.registry.getBindings()) {
        if (typeof key === "string") app.provide?.(key, client);
      }
      const client = module.getClient();
      if (client) installVue3Telemetry({ client, app, runtime: "client" });
    },
  };
}

export function injectTelemetry(
  inject: (key: string | symbol) => TelemetryClient,
  key = "telemetry.client",
): TelemetryClient {
  return inject(key);
}

export interface Vue3TelemetryBindings {
  createPlugin: () => ReturnType<typeof createVue3TelemetryPlugin>;
  inject: typeof injectTelemetry;
}

export function attachVue3Bindings<T extends TelemetryModule>(
  module: T,
): T & Vue3TelemetryBindings {
  return {
    ...module,
    createPlugin: () => createVue3TelemetryPlugin(module),
    inject: injectTelemetry,
  };
}
