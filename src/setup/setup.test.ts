import { describe, expect, it, vi } from "vitest";
import { createTelemetry } from "./index.js";
import { Console } from "../providers/console/index.js";
import { Callback } from "../providers/callback/index.js";
import { registerCallbackProvider } from "../providers/callback/index.js";

describe("createTelemetry (setup)", () => {
  it("defaults to console provider when providers omitted", async () => {
    const telemetry = createTelemetry({ appId: "shop", runtime: "client" });
    const init = await telemetry.initClient();
    expect(init.api.config.providers[0]?.type).toBe("console");
  });

  it("injects callback via provider definition", async () => {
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
    registerCallbackProvider("bridge", () => undefined);
  });

  it("creates both runtimes when ssr is true", async () => {
    const telemetry = createTelemetry({ appId: "shop", ssr: true, providers: [Console()] });
    await telemetry.initClient();
    await telemetry.initServer();
    expect(telemetry.module.getClient()).toBeDefined();
    expect(telemetry.module.getServer()).toBeDefined();
  });

  it("returns empty extensions when no provider contributors apply", async () => {
    const telemetry = createTelemetry({
      appId: "shop",
      runtime: "client",
      providers: [Console()],
    });
    const init = await telemetry.initClient();
    expect(init.extensions).toEqual({});
  });

  it("exposes bindings for user DI after init", async () => {
    const telemetry = createTelemetry({
      appId: "shop",
      runtime: "client",
      providers: [Console()],
    });
    await telemetry.initClient();
    const bindings = telemetry.module.resolveBindings();
    expect(bindings["telemetry.client"]).toBe(telemetry.module.getClient());
  });
});
