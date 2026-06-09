import { describe, expect, it, vi } from "vitest";
import { createTelemetry } from "./setup/index.js";
import { Console } from "./providers/console/index.js";
import { Callback } from "./providers/callback/index.js";
import { reactRouter } from "./adapters/react-router.js";
import { vue3 } from "./adapters/vue3.js";

describe("createTelemetry", () => {
  it("creates module with platform + provider definitions after init", async () => {
    const telemetry = createTelemetry({
      platform: reactRouter,
      appId: "shop",
      providers: [Console()],
    });

    await telemetry.initClient();
    await telemetry.initServer();

    expect(telemetry.module.getClient()).toBeDefined();
    expect(telemetry.module.getServer()).toBeDefined();
    expect(telemetry.module.runWithReactRouterRequest).toBeTypeOf("function");
    expect(telemetry.module.Provider).toBeTypeOf("function");
    expect(telemetry.module.useTelemetry).toBeTypeOf("function");
    expect(
      telemetry.module.getClient()?.config.providers.some((p) => p.type === "console"),
    ).toBe(true);
  });

  it("creates client-only module for Vue3 platform", async () => {
    const telemetry = createTelemetry({
      platform: vue3,
      appId: "shop",
      runtime: "client",
      providers: [Console()],
    });

    await telemetry.initClient();

    expect(telemetry.module.getClient()).toBeDefined();
    expect(telemetry.module.getServer()).toBeUndefined();
  });

  it("defaults to console provider when providers omitted", async () => {
    const telemetry = createTelemetry({
      appId: "shop",
      runtime: "client",
    });
    const init = await telemetry.initClient();
    expect(init.api.config.providers[0]?.type).toBe("console");
  });

  it("injects callback handler from provider definition", async () => {
    const handler = vi.fn();
    const telemetry = createTelemetry({
      appId: "shop",
      runtime: "client",
      providers: [Callback({ id: "bridge", runtime: "both", handler })],
    });

    const init = await telemetry.initClient();
    init.api.captureError(new Error("boom"));
    await new Promise((r) => setTimeout(r, 0));
    expect(handler).toHaveBeenCalled();
  });

  it("getClient is undefined on module before initClient", () => {
    const telemetry = createTelemetry({
      platform: vue3,
      appId: "shop",
      runtime: "client",
      providers: [Console()],
    });

    expect(telemetry.module.getClient()).toBeUndefined();
  });
});
