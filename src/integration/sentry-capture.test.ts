import { describe, expect, it, vi } from "vitest";
import { createTelemetry } from "../setup/index.js";
import { Console } from "../providers/console/index.js";
import { Sentry } from "../providers/sentry/client/index.js";

describe("integration: createTelemetry + Sentry mock", () => {
  it("initClient then captureError forwards to injected Sentry client", async () => {
    const captureException = vi.fn().mockReturnValue("event-id");
    const init = vi.fn();
    const getClient = vi.fn(() => undefined);

    const telemetry = createTelemetry({
      appId: "integration-shop",
      runtime: "client",
      providers: [
        Console({ level: "error" }),
        Sentry({
          inject: { client: { init, getClient, captureException } },
          dsn: "https://examplePublicKey@o0.ingest.sentry.io/0",
          runtime: "client",
        }),
      ],
    });

    const initResult = await telemetry.initClient();
    initResult.listenUnhandledErrors();

    initResult.api.captureError(new Error("integration boom"), {
      framework: "react",
      handled: true,
    });

    await new Promise((r) => setTimeout(r, 0));

    expect(init).toHaveBeenCalledOnce();
    expect(captureException).toHaveBeenCalledOnce();
    const [err] = captureException.mock.calls[0] as [Error];
    expect(err.message).toBe("integration boom");
  });
});
