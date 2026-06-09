import { describe, expect, it, vi } from "vitest";
import { Sentry } from "./definition.js";
import { resolveProviderDefinitions } from "../../resolve-definitions.js";
import { SentryClientRegistry } from "../registry.js";

describe("Sentry server definition", () => {
  it("emits a single server provider config from dsn", () => {
    const registry = new SentryClientRegistry();
    const configs = resolveProviderDefinitions(
      [
        Sentry({
          dsn: "https://server@o.ingest/1",
          features: { tracing: true },
        }),
      ],
      registry,
    );

    expect(configs).toHaveLength(1);
    expect(configs?.[0]).toMatchObject({
      type: "sentry",
      runtime: "server",
      dsn: "https://server@o.ingest/1",
      features: { tracing: true },
    });
  });

  it("registers injected SDK via inject.server", () => {
    const registry = new SentryClientRegistry();
    const captureException = vi.fn();
    Sentry({
      inject: { server: { captureException } },
      dsn: "https://example@o.ingest/0",
    }).inject?.({ sentryRegistry: registry, registerCallback: vi.fn() });

    expect(registry.getRegistered("server")).toEqual({ captureException });
  });
});
