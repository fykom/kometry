import type { TelemetryClient } from "../core/client.js";
import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryPlatform } from "../platforms/types.js";
import { createModuleShell } from "../setup/module-shell.js";
import type { PlatformBuildContext } from "../setup/platform-context.js";
import {
  attachNuxtBindings,
  type NuxtTelemetryBindings,
} from "./nuxt-di.js";
import type { Vue3AppLike } from "./vue3.js";
import { installVue3Telemetry } from "./vue3.js";

export interface NuxtAppLike {
  vueApp: Vue3AppLike;
  hook(name: string, fn: (...args: unknown[]) => void): void;
  provide?: (key: string, value: unknown) => void;
  ssrContext?: { url?: string; event?: { node?: { req?: { headers?: Record<string, string | string[] | undefined>; url?: string } } } };
}

function applySsrRequestContext(
  client: TelemetryClient,
  nuxtApp: NuxtAppLike,
): void {
  if (client.runtime !== "server") return;

  const req = nuxtApp.ssrContext?.event?.node?.req;
  const url = nuxtApp.ssrContext?.url ?? req?.url;
  if (!url) return;

  const host = req?.headers?.host;
  const absoluteUrl =
    typeof host === "string" && !url.startsWith("http")
      ? `https://${host}${url}`
      : url;

  client.setRequestContext({
    url: absoluteUrl,
    route: url.split("?")[0],
    userAgent:
      typeof req?.headers?.["user-agent"] === "string"
        ? req.headers["user-agent"]
        : undefined,
  });
}

export function wireNuxtDiHooks(
  client: TelemetryClient,
  nuxtApp: NuxtAppLike,
  _runtime?: "client" | "server",
): void {
  client.setFramework("nuxt");

  if (client.isClient) {
    installVue3Telemetry({ client, app: nuxtApp.vueApp });
  }

  nuxtApp.hook("app:error", (error: unknown) => {
    client.captureError(error, {
      framework: "nuxt",
      handled: false,
      metadata: {
        source: "nuxt:app:error",
        runtime: client.runtime,
      },
    });
  });

  if (client.isClient && typeof window !== "undefined") {
    nuxtApp.hook("page:finish", () => {
      client.setContext({
        route: window.location.pathname,
        url: window.location.href,
      });
    });
  }

  if (client.isServer) {
    nuxtApp.hook("vue:setup", () => {
      applySsrRequestContext(client, nuxtApp);
    });
  }
}

export { installVue3Telemetry };

export interface NuxtTelemetryModule extends TelemetryModule, NuxtTelemetryBindings {}

export const nuxt: TelemetryPlatform<NuxtTelemetryModule> = {
  id: "nuxt",
  defaultSsr: true,
  buildModule(ctx: PlatformBuildContext<NuxtTelemetryModule>) {
    return attachNuxtBindings(createModuleShell(ctx));
  },
};
