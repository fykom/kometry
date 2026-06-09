import { describe, expect, it } from "vitest";
import { parseTelemetryConfig } from "./config.js";
import { parseProviderConfig, parseProviderConfigs } from "./provider.js";

describe("provider parsing", () => {
  it("accepts console, http, and sentry providers", () => {
    const configs = parseProviderConfigs([
      { type: "console", level: "warn" },
      {
        type: "http",
        endpoint: "https://telemetry.example.com/ingest",
        batch: { maxSize: 5, flushIntervalMs: 1000 },
      },
      {
        type: "sentry",
        dsn: "https://key@o0.ingest.sentry.io/0",
        environment: "production",
      },
    ]);
    expect(configs).toHaveLength(3);
  });

  it("rejects invalid http endpoint", () => {
    expect(() => parseProviderConfig({ type: "http", endpoint: "not-a-url" })).toThrow();
  });
});

describe("telemetry config", () => {
  it("defaults providers to console", () => {
    const config = parseTelemetryConfig({ appId: "shop" });
    expect(config.providers).toEqual([
      { type: "console", level: "error", runtime: "both" },
    ]);
  });

  it("falls back to console when providers is empty", () => {
    const config = parseTelemetryConfig({ appId: "shop", providers: [] });
    expect(config.providers).toEqual([
      { type: "console", level: "error", runtime: "both" },
    ]);
  });

  it("parses breadcrumbs config", () => {
    const config = parseTelemetryConfig({
      appId: "shop",
      breadcrumbs: { enabled: false, maxSize: 25 },
    });
    expect(config.breadcrumbs).toEqual({ enabled: false, maxSize: 25 });
  });

  it("parses full config", () => {
    const config = parseTelemetryConfig({
      appId: "shop",
      environment: "production",
      sampleRate: 0.5,
      providers: [{ type: "console", level: "error", runtime: "both" }],
    });
    expect(config.appId).toBe("shop");
    expect(config.environment).toBe("production");
  });
});
