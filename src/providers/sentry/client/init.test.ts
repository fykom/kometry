import { describe, expect, it } from "vitest";
import { buildSentryInitOptions } from "./init.js";
import type { SentryProviderConfig } from "../schema.js";

const baseConfig: SentryProviderConfig = {
  type: "sentry",
  dsn: "https://key@o0.ingest.sentry.io/0",
  enabled: true,
  runtime: "client",
};

describe("buildSentryInitOptions (client)", () => {
  it("merges tracing sample rate when features.tracing is enabled", async () => {
    const options = await buildSentryInitOptions({
      ...baseConfig,
      features: { tracing: { tracesSampleRate: 0.2 } },
    });
    expect(options.tracesSampleRate).toBe(0.2);
  });

  it("does not override initOptions sample rates", async () => {
    const options = await buildSentryInitOptions({
      ...baseConfig,
      features: { tracing: true },
      initOptions: { tracesSampleRate: 0.5 },
    });
    expect(options.tracesSampleRate).toBe(0.5);
  });
});
