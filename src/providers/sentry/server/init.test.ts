import { describe, expect, it } from "vitest";
import { buildSentryInitOptions } from "./init.js";
import type { SentryProviderConfig } from "../schema.js";

const baseConfig: SentryProviderConfig = {
  type: "sentry",
  dsn: "https://key@o0.ingest.sentry.io/0",
  enabled: true,
  runtime: "server",
};

describe("buildSentryInitOptions (server)", () => {
  it("enables logs when features.logs is true", async () => {
    const options = await buildSentryInitOptions({
      ...baseConfig,
      features: { logs: true },
    });
    expect(options.enableLogs).toBe(true);
  });
});
