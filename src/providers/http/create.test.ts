import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { createHttpProvider } from "./create.js";
import type { TelemetryEvent } from "../../core/types.js";

const sampleEvent: TelemetryEvent = {
  id: "evt-http",
  timestamp: new Date().toISOString(),
  runtime: "client",
  kind: "log",
  framework: "browser",
  message: "hello",
  level: "info",
  context: { appId: "shop" },
};

describe("http provider batching", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200 }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("buffers until maxSize then posts batch payload", async () => {
    const provider = createHttpProvider({
      type: "http",
      endpoint: "https://telemetry.example.com/ingest",
      method: "POST",
      runtime: "client",
      batch: { maxSize: 2, flushIntervalMs: 60_000 },
    });

    provider.send(sampleEvent);
    provider.send({ ...sampleEvent, id: "evt-2" });
    await new Promise((r) => setTimeout(r, 0));

    expect(fetch).toHaveBeenCalledOnce();
    const [, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string) as { events: TelemetryEvent[] };
    expect(body.events).toHaveLength(2);
  });

  it("flush() drains the buffer", async () => {
    const provider = createHttpProvider({
      type: "http",
      endpoint: "https://telemetry.example.com/ingest",
      method: "POST",
      runtime: "client",
      batch: { maxSize: 10, flushIntervalMs: 60_000 },
    });

    provider.send(sampleEvent);
    await provider.flush?.();

    expect(fetch).toHaveBeenCalledOnce();
  });
});
