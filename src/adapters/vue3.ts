import type { TelemetryClient } from "../core/client.js";
import { resolveRuntime } from "../core/runtime.js";
import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryPlatform } from "../platforms/types.js";
import type { TelemetryRuntimeInput } from "../schema/runtime.js";
import { createModuleShell } from "../setup/module-shell.js";
import type { PlatformBuildContext } from "../setup/platform-context.js";
import {
  attachVue3Bindings,
  type Vue3TelemetryBindings,
} from "./vue3-di.js";

export interface Vue3AppLike {
  config: {
    errorHandler?: (
      err: unknown,
      instance: unknown,
      info: string,
    ) => void;
  };
  provide?: (key: string | symbol, value: unknown) => void;
}

export interface Vue3TelemetryOptions {
  client: TelemetryClient;
  app: Vue3AppLike;
  /** Skip Vue errorHandler on server (SSR). Default: only install on client. */
  runtime?: TelemetryRuntimeInput;
}

export function installVue3Telemetry({
  client,
  app,
  runtime = "auto",
}: Vue3TelemetryOptions): () => void {
  const resolved = resolveRuntime(runtime);
  client.setFramework("vue3");

  if (resolved === "server") {
    return () => undefined;
  }

  const previous = app.config.errorHandler;

  app.config.errorHandler = (err, instance, info) => {
    client.captureError(err, {
      framework: "vue3",
      handled: true,
      metadata: {
        vueInfo: info,
        componentName: getVue3ComponentName(instance),
      },
    });
    previous?.(err, instance, info);
  };

  return () => {
    app.config.errorHandler = previous;
  };
}

function getVue3ComponentName(instance: unknown): string | undefined {
  if (!instance || typeof instance !== "object") return undefined;
  const type = (instance as { type?: { name?: string; __name?: string } }).type;
  return type?.name ?? type?.__name;
}

export interface Vue3TelemetryModule extends TelemetryModule, Vue3TelemetryBindings {}

export const vue3: TelemetryPlatform<Vue3TelemetryModule> = {
  id: "vue3",
  buildModule(ctx: PlatformBuildContext<Vue3TelemetryModule>) {
    return attachVue3Bindings(createModuleShell(ctx));
  },
};
