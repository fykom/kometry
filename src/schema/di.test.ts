import { describe, expect, it } from "vitest";
import { parseTelemetryDiSchema } from "./di.js";
import { createTelemetry } from "../setup/index.js";
import { Console } from "../providers/console/index.js";
import { angular } from "../adapters/angular.js";
import { createFrameworkDiBinding } from "../di/framework-bindings.js";

describe("TelemetryDiSchema", () => {
  it("parses core config without framework field", () => {
    const parsed = parseTelemetryDiSchema({
      config: { appId: "shop" },
    });
    expect(parsed.framework).toBe("generic");
  });

  it("creates client and server after init when ssr is true", async () => {
    const telemetry = createTelemetry({
      appId: "shop",
      providers: [Console()],
      ssr: true,
    });
    await telemetry.initClient();
    await telemetry.initServer();

    expect(telemetry.module.getClient()).toBeDefined();
    expect(telemetry.module.getServer()).toBeDefined();
  });

  it("emits angular provider descriptors when platform is Angular", async () => {
    const telemetry = createTelemetry({
      platform: angular,
      appId: "shop",
      runtime: "client",
      providers: [Console()],
    });
    await telemetry.initClient();

    const binding = createFrameworkDiBinding(telemetry.module.registry);
    expect(binding.kind).toBe("angular");
    if (binding.kind === "angular") {
      expect(binding.providers.length).toBeGreaterThan(0);
    }
  });
});
