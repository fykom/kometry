import type { SentryFeaturesConfig } from "./features.js";
import type { SentryProviderConfig } from "./schema.js";
import type { SentryLike } from "./types.js";

/** Per-runtime Sentry options (dsn, env, features overrides, …). */
export interface SentryRuntimeSettings {
  dsn?: string;
  environment?: string;
  release?: string;
  level?: SentryProviderConfig["level"];
  initOptions?: Record<string, unknown>;
  features?: SentryFeaturesConfig;
}

export interface SentryInject {
  client?: SentryLike;
  server?: SentryLike;
}

export type SentrySharedInput = Omit<
  SentryProviderConfig,
  "type" | "enabled" | "runtime"
> & {
  enabled?: boolean;
  runtime?: SentryProviderConfig["runtime"];
  inject?: SentryInject;
  client?: SentryRuntimeSettings;
  server?: SentryRuntimeSettings;
};

function mergeSentryFeatures(
  base?: SentryFeaturesConfig,
  override?: SentryFeaturesConfig,
): SentryFeaturesConfig | undefined {
  if (!base) return override;
  if (!override) return base;
  const reactRouter =
    base.reactRouter &&
    override.reactRouter &&
    typeof base.reactRouter === "object" &&
    typeof override.reactRouter === "object"
      ? { ...base.reactRouter, ...override.reactRouter }
      : (override.reactRouter ?? base.reactRouter);
  return { ...base, ...override, reactRouter };
}

function pickSharedFields(input: SentrySharedInput): SentrySharedInput {
  const { client: _c, server: _s, inject: _i, ...shared } = input;
  return shared;
}

function buildRuntimeConfig(
  shared: SentrySharedInput,
  runtime: "client" | "server",
  settings?: SentryRuntimeSettings,
): SentryProviderConfig {
  return {
    type: "sentry",
    enabled: shared.enabled ?? true,
    runtime,
    id: shared.id,
    dsn: settings?.dsn ?? shared.dsn,
    environment: settings?.environment ?? shared.environment,
    release: settings?.release ?? shared.release,
    level: settings?.level ?? shared.level,
    initOptions: settings?.initOptions ?? shared.initOptions,
    features: mergeSentryFeatures(shared.features, settings?.features),
  };
}

export interface NormalizedSentryDefinition {
  inject: SentryInject;
  configs: SentryProviderConfig[];
  libraryConfig: SentryProviderConfig | null;
}

export function normalizeSentryDefinition(
  input: SentrySharedInput,
): NormalizedSentryDefinition {
  const inject: SentryInject = { ...(input.inject ?? {}) };
  const clientSettings = input.client;
  const serverSettings = input.server;
  const hasSplit = clientSettings !== undefined || serverSettings !== undefined;

  if (!hasSplit) {
    const shared = pickSharedFields(input);
    const fullConfig: SentryProviderConfig = {
      type: "sentry",
      enabled: shared.enabled ?? true,
      runtime: shared.runtime ?? "both",
      id: shared.id,
      dsn: shared.dsn,
      environment: shared.environment,
      release: shared.release,
      level: shared.level,
      features: shared.features,
      initOptions: shared.initOptions,
    };
    return {
      inject,
      configs: [fullConfig],
      libraryConfig: fullConfig,
    };
  }

  const configs: SentryProviderConfig[] = [];
  const shared = pickSharedFields(input);
  if (clientSettings !== undefined) {
    configs.push(buildRuntimeConfig(shared, "client", clientSettings));
  }
  if (serverSettings !== undefined) {
    configs.push(buildRuntimeConfig(shared, "server", serverSettings));
  }

  const libraryConfig =
    configs.find((c) => c.runtime === "client") ?? configs[0] ?? null;

  return { inject, configs, libraryConfig };
}

/** Client entry — never emits server provider configs. */
export function normalizeClientSentryDefinition(
  input: SentrySharedInput,
): NormalizedSentryDefinition {
  const inject: SentryInject = { client: input.inject?.client };
  const shared = pickSharedFields(input);

  if (input.client !== undefined) {
    const config = buildRuntimeConfig(shared, "client", input.client);
    return { inject, configs: [config], libraryConfig: config };
  }

  const config: SentryProviderConfig = {
    type: "sentry",
    enabled: shared.enabled ?? true,
    runtime: "client",
    id: shared.id,
    dsn: shared.dsn,
    environment: shared.environment,
    release: shared.release,
    level: shared.level,
    features: shared.features,
    initOptions: shared.initOptions,
  };
  return { inject, configs: [config], libraryConfig: config };
}

/** Server entry — never emits client provider configs. */
export function normalizeServerSentryDefinition(
  input: SentrySharedInput,
): NormalizedSentryDefinition {
  const inject: SentryInject = { server: input.inject?.server };
  const shared = pickSharedFields(input);

  if (input.server !== undefined) {
    const config = buildRuntimeConfig(shared, "server", input.server);
    return { inject, configs: [config], libraryConfig: null };
  }

  const config: SentryProviderConfig = {
    type: "sentry",
    enabled: shared.enabled ?? true,
    runtime: "server",
    id: shared.id,
    dsn: shared.dsn,
    environment: shared.environment,
    release: shared.release,
    level: shared.level,
    features: shared.features,
    initOptions: shared.initOptions,
  };
  return { inject, configs: [config], libraryConfig: null };
}
