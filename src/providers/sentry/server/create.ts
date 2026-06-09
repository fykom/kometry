import type { TelemetryEvent, TelemetryProvider } from "../../../core/types.js";
import type { SentryProviderConfig } from "../schema.js";
import { buildSentryInitOptions } from "./init.js";
import { prepareSentryProvider } from "./prepare.js";
import { sendTelemetryEventToSentry } from "../send-event.js";
import type { SentryClientRegistry } from "../registry.js";
import type { SentryLike } from "../types.js";

export type {
  SentryLike,
  SentryCaptureContext,
  SentryLogger,
  SentryBreadcrumb,
} from "../types.js";

const initPromises = new Map<string, Promise<void>>();

const lazyImport = new Function(
  "moduleId",
  "return import(moduleId);",
) as (moduleId: string) => Promise<SentryLike>;

async function loadServerSentry(registry: SentryClientRegistry): Promise<SentryLike> {
  const registered = registry.getRegistered("server");
  if (registered) return registered;

  const cached = registry.getLoaded("server");
  if (cached) return cached;

  try {
    const mod = await lazyImport("@sentry/node");
    registry.setLoaded("server", mod);
    return mod;
  } catch (error) {
    throw new Error(
      `[telemetry] Sentry server provider could not load @sentry/node. Pass Sentry({ inject: { server } }) or install @sentry/node. { cause: ${error instanceof Error ? error.message : String(error)} }`,
    );
  }
}

function sentryInitKey(config: SentryProviderConfig): string {
  return `server:${config.id ?? "sentry"}`;
}

function hasSentryDsn(
  config: SentryProviderConfig,
  Sentry: SentryLike,
  registry: SentryClientRegistry,
): boolean {
  const existingClient = Sentry.getClient?.();
  const usingInjectedClient = registry.getRegistered("server") !== null;
  return Boolean(config.dsn ?? existingClient?.getOptions().dsn ?? usingInjectedClient);
}

export async function ensureSentryInitialized(
  config: SentryProviderConfig,
  registry: SentryClientRegistry,
): Promise<SentryLike | null> {
  if (config.enabled === false) return null;

  const key = sentryInitKey(config);
  const existing = initPromises.get(key);
  if (existing) {
    await existing;
    return getSentryModule(registry);
  }

  const promise = (async () => {
    const Sentry = await loadServerSentry(registry);
    if (!hasSentryDsn(config, Sentry, registry)) {
      console.warn(
        `[telemetry:${config.id ?? "sentry"}] Sentry needs "dsn" or a pre-initialized client.`,
      );
      return;
    }

    const sdkClient = Sentry.getClient?.();
    if (!sdkClient && config.dsn) {
      const initOptions = await buildSentryInitOptions(config);
      Sentry.init?.(initOptions);
    }
  })();

  initPromises.set(key, promise);
  await promise;
  return getSentryModule(registry);
}

export async function getSentryModule(
  registry: SentryClientRegistry,
): Promise<SentryLike | null> {
  try {
    return await loadServerSentry(registry);
  } catch {
    return null;
  }
}

export function createSentryProvider(
  config: SentryProviderConfig,
  registry: SentryClientRegistry,
): TelemetryProvider {
  const id = config.id ?? "sentry";
  const isServerProviderInBrowser = (): boolean =>
    typeof window !== "undefined";

  return {
    id,
    type: "sentry",
    prepare() {
      return prepareSentryProvider(config, registry);
    },
    async send(event: TelemetryEvent) {
      if (config.enabled === false) return;
      if (isServerProviderInBrowser()) return;

      const Sentry = await ensureSentryInitialized(config, registry);
      if (!Sentry) return;

      sendTelemetryEventToSentry(Sentry, event, config);
    },
  };
}
