import { describe, expect, it } from "vitest";
import { createTelemetry } from "./index.js";
import { reactRouter } from "../adapters/react-router.js";
import { Console } from "../providers/console/index.js";
import { Sentry as SentryClient } from "../providers/sentry/client/index.js";
import { Sentry as SentryServer } from "../providers/sentry/server/index.js";
import "../providers/sentry/react-router/index.js";

describe("createTelemetry (reactRouter + sentry/react-router provider)", () => {
  it("attaches sentry.reactRouter extensions for React Router + Sentry", async () => {
    const telemetry = createTelemetry({
      appId: "shop",
      platform: reactRouter,
      ssr: true,
      providers: [
        Console(),
        SentryClient({
          dsn: "https://examplePublicKey@o0.ingest.sentry.io/0",
          features: { reactRouter: { mode: "framework" } },
        }),
        SentryServer({
          dsn: "https://examplePublicKey@o0.ingest.sentry.io/0",
          features: { reactRouter: { mode: "framework" } },
        }),
      ],
    });

    const client = await telemetry.initClient();
    const server = await telemetry.initServer();

    expect(client.extensions.sentry?.reactRouter?.hydrationProps).toBeDefined();
    expect(client.extensions.sentry?.reactRouter?.hydrationProps.instrumentations).toEqual(
      [],
    );
    expect(client.extensions.sentry?.reactRouter?.initLibrarySentry).toBeUndefined();
    expect(server.extensions.sentry?.reactRouter?.serverInstrumentations).toBeTypeOf(
      "function",
    );
  });

  it("does not attach sentry extensions without Sentry provider", async () => {
    const telemetry = createTelemetry({
      appId: "shop",
      platform: reactRouter,
      providers: [Console()],
    });

    const init = await telemetry.initClient();
    expect(init.extensions.sentry).toBeUndefined();
  });
});
