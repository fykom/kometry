import {
  resolveLogsOptions,
  resolveProfilingOptions,
  resolveReactRouterOptions,
  resolveReplayOptions,
  resolveTracingOptions,
} from "../features.js";
import { getReactRouterSentryLoaders } from "../react-router-registry.js";
import type { SentryClientRegistry } from "../registry.js";
import type { SentryProviderConfig } from "../schema.js";

type IntegrationFactory = (options?: Record<string, unknown>) => unknown;

const lazyImport = new Function(
  "moduleId",
  "return import(moduleId);",
) as (moduleId: string) => Promise<Record<string, unknown>>;

function mergeIntegrations(
  ...lists: Array<unknown[] | undefined>
): unknown[] | undefined {
  const merged = lists.flatMap((list) => list ?? []);
  return merged.length > 0 ? merged : undefined;
}

async function loadBrowserIntegration(
  exportName: string,
  registry: SentryClientRegistry,
): Promise<IntegrationFactory | undefined> {
  const loaded = registry.getLoaded("client");
  if (loaded && typeof loaded === "object" && exportName in loaded) {
    const factory = (loaded as unknown as Record<string, unknown>)[exportName];
    if (typeof factory === "function") return factory as IntegrationFactory;
  }

  try {
    const mod = await lazyImport("@sentry/browser");
    const factory = mod[exportName];
    if (typeof factory === "function") return factory as IntegrationFactory;
  } catch {
  }
  console.warn(
    `[telemetry] Sentry feature requires @sentry/browser export "${exportName}", but it was not available at runtime.`,
  );
  return undefined;
}

export async function buildSentryInitOptions(
  config: SentryProviderConfig,
  registry: SentryClientRegistry,
): Promise<Record<string, unknown>> {
  const options: Record<string, unknown> = {
    dsn: config.dsn,
    environment: config.environment,
    release: config.release,
    ...config.initOptions,
  };

  const integrations: unknown[] = [
    ...((config.initOptions?.integrations as unknown[] | undefined) ?? []),
  ];

  const features = config.features;
  if (!features) {
    if (integrations.length > 0) options.integrations = integrations;
    return options;
  }

  const tracing = resolveTracingOptions(features.tracing);
  const reactRouter = resolveReactRouterOptions(features.reactRouter);
  let routingIntegrationAdded = false;

  if (reactRouter) {
    const loaders = getReactRouterSentryLoaders();
    if (loaders) {
      if (reactRouter.mode === "framework") {
        const rrIntegration =
          await loaders.loadFrameworkReactRouterTracingIntegration(reactRouter);
        if (rrIntegration) {
          integrations.push(rrIntegration);
          routingIntegrationAdded = true;
        }
      } else {
        const rrIntegration = await loaders.loadLibraryReactRouterTracingIntegration();
        if (rrIntegration) {
          integrations.push(rrIntegration);
          routingIntegrationAdded = true;
        }
      }
    }
  }

  if (tracing) {
    if (!routingIntegrationAdded) {
      const browserTracingIntegration = await loadBrowserIntegration(
        "browserTracingIntegration",
        registry,
      );
      if (browserTracingIntegration) {
        integrations.push(
          browserTracingIntegration({
            tracePropagationTargets: tracing.tracePropagationTargets ?? [
              "localhost",
              /^\//,
            ],
          }),
        );
      }
    }
    if (options.tracesSampleRate === undefined) {
      options.tracesSampleRate = tracing.tracesSampleRate ?? 0.1;
    }
  }

  const replay = resolveReplayOptions(features.replay);
  if (replay) {
    const replayIntegration = await loadBrowserIntegration("replayIntegration", registry);
    if (replayIntegration) {
      integrations.push(
        replayIntegration({
          maskAllText: replay.maskAllText,
          blockAllMedia: replay.blockAllMedia,
        }),
      );
    }
    if (options.replaysSessionSampleRate === undefined) {
      options.replaysSessionSampleRate = replay.replaysSessionSampleRate ?? 0.1;
    }
    if (options.replaysOnErrorSampleRate === undefined) {
      options.replaysOnErrorSampleRate = replay.replaysOnErrorSampleRate ?? 1;
    }
  }

  const profiling = resolveProfilingOptions(features.profiling);
  if (profiling) {
    const browserProfilingIntegration = await loadBrowserIntegration(
      "browserProfilingIntegration",
      registry,
    );
    if (browserProfilingIntegration) {
      integrations.push(browserProfilingIntegration());
    }
    if (options.profilesSampleRate === undefined) {
      options.profilesSampleRate = profiling.profilesSampleRate ?? 0.1;
    }
  }

  const logs = resolveLogsOptions(features.logs);
  if (logs && options.enableLogs === undefined) {
    options.enableLogs = true;
  }

  const merged = mergeIntegrations(integrations);
  if (merged) options.integrations = merged;

  return options;
}
