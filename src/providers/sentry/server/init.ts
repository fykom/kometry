import type { SentryProviderConfig } from "../schema.js";
import {
  resolveLogsOptions,
  resolveProfilingOptions,
  resolveTracingOptions,
} from "../features.js";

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

async function loadNodeProfilingIntegration(): Promise<IntegrationFactory | undefined> {
  try {
    const mod = await lazyImport("@sentry/profiling-node");
    const factory = mod.nodeProfilingIntegration;
    if (typeof factory === "function") return factory as IntegrationFactory;
  } catch {
  }
  console.warn(
    '[telemetry] Sentry server profiling requires "@sentry/profiling-node", but it was not available at runtime.',
  );
  return undefined;
}

export async function buildSentryInitOptions(
  config: SentryProviderConfig,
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
  if (tracing && options.tracesSampleRate === undefined) {
    options.tracesSampleRate = tracing.tracesSampleRate ?? 0.1;
  }

  const profiling = resolveProfilingOptions(features.profiling);
  if (profiling) {
    const nodeProfilingIntegration = await loadNodeProfilingIntegration();
    if (nodeProfilingIntegration) {
      integrations.push(nodeProfilingIntegration());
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
