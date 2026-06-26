import { describe, expect, it } from "vitest";
import { SentryClientRegistry } from "../registry.js";
import type { SentryProviderConfig } from "../schema.js";
import { buildSentryInitOptions } from "./init.js";

const baseConfig: SentryProviderConfig = {
  type: "sentry",
  dsn: "https://key@o0.ingest.sentry.io/0",
  enabled: true,
  runtime: "client",
};

describe("buildSentryInitOptions (client)", () => {
  it("merges tracing sample rate when features.tracing is enabled", async () => {
    const registry = new SentryClientRegistry();
    const options = await buildSentryInitOptions({
      ...baseConfig,
      features: { tracing: { tracesSampleRate: 0.2 } },
    }, registry);
    expect(options.tracesSampleRate).toBe(0.2);
  });

  it("does not override initOptions sample rates", async () => {
    const registry = new SentryClientRegistry();
    const options = await buildSentryInitOptions({
      ...baseConfig,
      features: { tracing: true },
      initOptions: { tracesSampleRate: 0.5 },
    }, registry);
    expect(options.tracesSampleRate).toBe(0.5);
  });
});
