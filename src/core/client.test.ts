import { describe, expect, it, vi } from "vitest";
import { createTelemetry } from "../setup/index.js";
import { Callback } from "../providers/callback/index.js";
import { registerCallbackProvider } from "../providers/callback/index.js";
import { isErrorEventKind } from "./types.js";

async function initClientOnly(
  input: Parameters<typeof createTelemetry>[0],
) {
  const handle = createTelemetry(input);
  return handle.initClient();
}

describe("TelemetryClient", () => {
  it("sends log events to all providers", async () => {
    const handler = vi.fn();
    const init = await initClientOnly({
      appId: "shop",
      runtime: "client",
      providers: [Callback({ id: "cb", runtime: "both", handler })],
    });

    init.api.log("info", "checkout_started", { cart_id: "abc" });
    await new Promise((r) => setTimeout(r, 0));

    expect(handler).toHaveBeenCalledOnce();
    const event = handler.mock.calls[0]![0];
    expect(event.kind).toBe("log");
    expect(event.message).toBe("checkout_started");
    expect(event.attributes).toEqual({ cart_id: "abc" });

    registerCallbackProvider("cb", () => undefined);
  });

  it("sends captureMessage as kind message", async () => {
    const handler = vi.fn();
    const init = await initClientOnly({
      appId: "shop",
      runtime: "client",
      providers: [Callback({ id: "cb2", runtime: "both", handler })],
    });

    init.api.captureMessage("slow payment", "warning", { ms: 3000 });
    await new Promise((r) => setTimeout(r, 0));

    const event = handler.mock.calls[0]![0];
    expect(event.kind).toBe("message");
    expect(event.level).toBe("warn");

    registerCallbackProvider("cb2", () => undefined);
  });

  it("attaches breadcrumb buffer to errors", async () => {
    const handler = vi.fn();
    const init = await initClientOnly({
      appId: "shop",
      runtime: "client",
      breadcrumbs: { enabled: true, maxSize: 10 },
      providers: [Callback({ id: "cb3", runtime: "both", handler })],
    });

    const client = init.api;
    client.log("info", "step_one");
    client.captureMessage("step_two", "info");
    client.captureError(new Error("boom"));
    await new Promise((r) => setTimeout(r, 0));

    const errorCall = handler.mock.calls.find(
      (call) => isErrorEventKind(call[0].kind),
    );
    expect(errorCall).toBeDefined();
    const event = errorCall![0];
    expect(event.breadcrumbs).toHaveLength(2);
    expect(event.breadcrumbs![0]!.message).toBe("step_one");
    expect(event.breadcrumbs![1]!.message).toBe("step_two");

    registerCallbackProvider("cb3", () => undefined);
  });

  it("does not sample log events with sampleRate 0", async () => {
    const handler = vi.fn();
    const init = await initClientOnly({
      appId: "shop",
      runtime: "client",
      sampleRate: 0,
      providers: [Callback({ id: "cb4", runtime: "both", handler })],
    });

    init.api.log("info", "always_sent");
    init.api.captureError(new Error("dropped"));
    await new Promise((r) => setTimeout(r, 0));

    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0]![0].kind).toBe("log");

    registerCallbackProvider("cb4", () => undefined);
  });
});
