import { describe, expect, it, vi } from "vitest";
import { createSentryProvider } from "./create.js";
import { SentryClientRegistry } from "../registry.js";
import type { TelemetryEvent } from "../../../core/types.js";

const sampleEvent: TelemetryEvent = {
  id: "evt-1",
  timestamp: new Date().toISOString(),
  runtime: "client",
  kind: "error",
  framework: "react",
  error: { name: "TypeError", message: "Cannot read properties of undefined" },
  context: { appId: "shop", environment: "production" },
  handled: true,
};

describe("sentry client provider", () => {
  it("prepare() initializes injected client without sending an event", async () => {
    const registry = new SentryClientRegistry();
    const init = vi.fn();
    registry.register({ init, getClient: () => undefined, captureException: vi.fn() }, "client");

    const provider = createSentryProvider(
      {
        type: "sentry",
        enabled: true,
        runtime: "client",
        dsn: "https://examplePublicKey@o0.ingest.sentry.io/0",
      },
      registry,
    );

    await provider.prepare?.();
    expect(init).toHaveBeenCalledOnce();
    await provider.send(sampleEvent);
    expect(init).toHaveBeenCalledOnce();
  });

  it("initializes injected client once when DSN is provided", async () => {
    const registry = new SentryClientRegistry();
    const init = vi.fn();
    const captureException = vi.fn().mockReturnValue("event-id");
    const getClient = vi.fn(() => undefined);
    registry.register({ init, getClient, captureException }, "client");

    const provider = createSentryProvider(
      {
        type: "sentry",
        enabled: true,
        runtime: "client",
        id: "sentry-init-injected",
        dsn: "https://examplePublicKey@o0.ingest.sentry.io/0",
      },
      registry,
    );

    await provider.send(sampleEvent);

    expect(init).toHaveBeenCalledOnce();
    expect(captureException).toHaveBeenCalledOnce();
  });

  it("forwards errors to a registered Sentry client", async () => {
    const registry = new SentryClientRegistry();
    const captureException = vi.fn().mockReturnValue("event-id");
    registry.register({ captureException }, "client");

    const provider = createSentryProvider(
      {
        type: "sentry",
        enabled: true,
        runtime: "client",
      },
      registry,
    );

    await provider.send(sampleEvent);

    expect(captureException).toHaveBeenCalledOnce();
    const [err, ctx] = captureException.mock.calls[0] as [
      Error,
      { tags?: Record<string, string> },
    ];
    expect(err.message).toBe(sampleEvent.error?.message ?? "Unknown");
    expect(ctx.tags?.telemetry_framework).toBe("react");
    expect(ctx.tags?.app_id).toBe("shop");
  });

  it("forwards log events to Sentry logger", async () => {
    const registry = new SentryClientRegistry();
    const info = vi.fn();
    registry.register(
      {
        captureException: vi.fn(),
        logger: { info },
      },
      "client",
    );

    const provider = createSentryProvider(
      { type: "sentry", enabled: true, runtime: "client" },
      registry,
    );

    await provider.send({
      ...sampleEvent,
      kind: "log",
      error: undefined,
      message: "checkout_started",
      level: "info",
      attributes: { cart_id: "x" },
    });

    expect(info).toHaveBeenCalledWith("checkout_started", { cart_id: "x" });
  });

  it("applies breadcrumbs before captureException", async () => {
    const registry = new SentryClientRegistry();
    const captureException = vi.fn();
    const addBreadcrumb = vi.fn();
    registry.register({ captureException, addBreadcrumb }, "client");

    const provider = createSentryProvider(
      { type: "sentry", enabled: true, runtime: "client" },
      registry,
    );

    await provider.send({
      ...sampleEvent,
      breadcrumbs: [
        { timestamp: new Date().toISOString(), message: "prior step", level: "info" },
      ],
    });

    expect(addBreadcrumb).toHaveBeenCalledOnce();
    expect(captureException).toHaveBeenCalledOnce();
  });
});
