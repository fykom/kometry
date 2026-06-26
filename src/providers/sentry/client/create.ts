import type { TelemetryEvent, TelemetryProvider } from "../../../core/types.js";
import type { SentryClientRegistry } from "../registry.js";
import type { SentryProviderConfig } from "../schema.js";
import { sendTelemetryEventToSentry } from "../send-event.js";
import type { SentryLike } from "../types.js";
import { buildSentryInitOptions } from "./init.js";
import { prepareSentryProvider } from "./prepare.js";

export type {
  SentryBreadcrumb,
  SentryCaptureContext,
  SentryLike,
  SentryLogger,
} from "../types.js";

const initPromises = new Map<string, Promise<void>>();

const lazyImport = new Function(
  "moduleId",
  "return import(moduleId);",
) as (moduleId: string) => Promise<SentryLike>;

async function loadBrowserSentry(registry: SentryClientRegistry): Promise<SentryLike> {
  const registered = registry.getRegistered("client");
  if (registered) return registered;

  const cached = registry.getLoaded("client");
  if (cached) return cached;

  try {
    const mod = await lazyImport("@sentry/browser");
    registry.setLoaded("client", mod);
    return mod;
  } catch (error) {
    throw new Error(
      `[telemetry] Sentry client provider could not load @sentry/browser. Pass Sentry({ inject: { client } }) or install @sentry/browser. { cause: ${error instanceof Error ? error.message : String(error)} }`,
    );
  }
}

function sentryInitKey(config: SentryProviderConfig): string {
  return `client:${config.id ?? "sentry"}`;
}

function hasSentryDsn(
  config: SentryProviderConfig,
  Sentry: SentryLike,
  registry: SentryClientRegistry,
): boolean {
  const existingClient = Sentry.getClient?.();
  const usingInjectedClient = registry.getRegistered("client") !== null;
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
    const Sentry = await loadBrowserSentry(registry);
    if (!hasSentryDsn(config, Sentry, registry)) {
      console.warn(
        `[telemetry:${config.id ?? "sentry"}] Sentry needs "dsn" or a pre-initialized client.`,
      );
      return;
    }

    const sdkClient = Sentry.getClient?.();
    if (!sdkClient && config.dsn) {
      const initOptions = await buildSentryInitOptions(config, registry);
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
    return await loadBrowserSentry(registry);
  } catch {
    return null;
  }
}

export function createSentryProvider(
  config: SentryProviderConfig,
  registry: SentryClientRegistry,
): TelemetryProvider {
  const id = config.id ?? "sentry";

  return {
    id,
    type: "sentry",
    prepare() {
      return prepareSentryProvider(config, registry);
    },
    async send(event: TelemetryEvent) {
      if (config.enabled === false) return;

      const Sentry = await ensureSentryInitialized(config, registry);
      if (!Sentry) return;

      sendTelemetryEventToSentry(Sentry, event, config);
    },
  };
}
