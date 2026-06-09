import { describe, expect, it } from "vitest";
import { bindClient, captureError, getClient, log, unbindClient } from "./client.js";
import { initClientTelemetry } from "../core/client.js";

describe("@komerce/telemetry/client runtime facade", () => {
  it("throws when not bound", () => {
    unbindClient();
    expect(() => getClient()).toThrow(/not bound/i);
    expect(() => log("info", "x")).toThrow(/not bound/i);
  });

  it("forwards to bound client", () => {
    const client = initClientTelemetry({
      appId: "test",
      providers: [{ type: "console", level: "error", runtime: "both" }],
    });
    bindClient(client);
    expect(() => captureError(new Error("x"))).not.toThrow();
    unbindClient();
  });
});
