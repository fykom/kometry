import { describe, expect, it } from "vitest";
import { createTelemetry } from "../../setup/index.js";
import { Console } from "../../providers/console/index.js";
import { reactRouter } from "../react-router.js";

describe("reactRouter adapter", () => {
  it("works via createTelemetry({ platform: reactRouter }) after init", async () => {
    const telemetry = createTelemetry({
      appId: "shop",
      platform: reactRouter,
      providers: [Console()],
    });
    await telemetry.initClient();
    await telemetry.initServer();

    expect(telemetry.module.getClient()?.config.appId).toBe("shop");
    expect(telemetry.module.tokens.client).toBe("telemetry.client");
    expect(telemetry.module.resolveBindings()["telemetry.client"]).toBe(
      telemetry.module.getClient(),
    );
  });
});
