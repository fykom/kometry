import { describe, expect, it, vi } from "vitest";
import { Sentry } from "./definition.js";
import { resolveProviderDefinitions } from "../../resolve-definitions.js";
import { SentryClientRegistry } from "../registry.js";

describe("Sentry client definition", () => {
  it("emits a single client provider config from dsn", () => {
    const registry = new SentryClientRegistry();
    const configs = resolveProviderDefinitions(
      [
        Sentry({
          dsn: "https://client@o.ingest/1",
          features: { tracing: true },
        }),
      ],
      registry,
    );

    expect(configs).toHaveLength(1);
    expect(configs?.[0]).toMatchObject({
      type: "sentry",
      runtime: "client",
      dsn: "https://client@o.ingest/1",
      features: { tracing: true },
    });
  });

  it("normalizes client block into client runtime config", () => {
    const registry = new SentryClientRegistry();
    const configs = resolveProviderDefinitions(
      [
        Sentry({
          features: { tracing: true },
          client: { dsn: "https://client@o.ingest/1" },
        }),
      ],
      registry,
    );

    expect(configs).toHaveLength(1);
    expect(configs?.[0]).toMatchObject({
      runtime: "client",
      dsn: "https://client@o.ingest/1",
    });
  });

  it("registers injected SDK via inject.client", () => {
    const registry = new SentryClientRegistry();
    const captureException = vi.fn();
    Sentry({
      inject: { client: { captureException } },
      dsn: "https://example@o.ingest/0",
    }).inject?.({ sentryRegistry: registry, registerCallback: vi.fn() });

    expect(registry.getRegistered("client")).toEqual({ captureException });
  });
});
