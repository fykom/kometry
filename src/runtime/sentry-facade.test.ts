import { describe, expect, it, vi } from "vitest";
import { initClientTelemetry } from "../core/client.js";
import type { TelemetryProvider } from "../core/types.js";
import { bindClient, unbindClient } from "./client.js";
import { captureError, log } from "./client/sentry.js";

describe("runtime client/sentry facade", () => {
  it("sends only to sentry provider after bindClient", async () => {
    const consoleSend = vi.fn();
    const sentrySend = vi.fn().mockResolvedValue(undefined);

    const consoleProvider: TelemetryProvider = {
      id: "console",
      type: "console",
      send: consoleSend,
    };
    const sentryProvider: TelemetryProvider = {
      id: "sentry",
      type: "sentry",
      send: sentrySend,
    };

    const client = initClientTelemetry({
      appId: "test",
      providers: [],
      runtimeProviders: [consoleProvider, sentryProvider],
    });

    bindClient(client);
    captureError(new Error("sentry only"));
    log("info", "sentry log");
    await new Promise((r) => setTimeout(r, 0));

    expect(sentrySend).toHaveBeenCalledTimes(2);
    expect(consoleSend).not.toHaveBeenCalled();
    unbindClient();
  });

  it("captureError on /client still hits all providers", async () => {
    const consoleSend = vi.fn();
    const sentrySend = vi.fn().mockResolvedValue(undefined);

    const client = initClientTelemetry({
      appId: "test",
      providers: [],
      runtimeProviders: [
        { id: "console", type: "console", send: consoleSend },
        { id: "sentry", type: "sentry", send: sentrySend },
      ],
    });

    bindClient(client);
    const { captureError: captureAll } = await import("./client.js");
    captureAll(new Error("all providers"));
    await new Promise((r) => setTimeout(r, 0));

    expect(consoleSend).toHaveBeenCalledOnce();
    expect(sentrySend).toHaveBeenCalledOnce();
    unbindClient();
  });
});
