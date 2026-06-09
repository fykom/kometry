var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// dist/chunk-NS7PDIZV.js
function schemaError(message) {
  return new Error(`[telemetry] ${message}`);
}
function assertNonEmptyString(value, field) {
  if (typeof value !== "string" || value.length === 0) {
    throw schemaError(`${field} must be a non-empty string`);
  }
  return value;
}
function assertOptionalString(value, field) {
  if (value === void 0) return void 0;
  if (typeof value !== "string") {
    throw schemaError(`${field} must be a string`);
  }
  return value;
}
function assertSampleRate(value, field) {
  if (value === void 0) return void 0;
  if (typeof value !== "number" || value < 0 || value > 1) {
    throw schemaError(`${field} must be a number between 0 and 1`);
  }
  return value;
}
function assertBoolean(value, field) {
  if (value === void 0) return void 0;
  if (typeof value !== "boolean") {
    throw schemaError(`${field} must be a boolean`);
  }
  return value;
}
function assertHttpUrl(value, field) {
  const str = assertNonEmptyString(value, field);
  try {
    const url = new URL(str);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("invalid protocol");
    }
  } catch {
    throw schemaError(`${field} must be a valid http(s) URL`);
  }
  return str;
}
function parseProviderRuntime(value, fallback = "both") {
  if (value === void 0) return fallback;
  if (value === "client" || value === "server" || value === "both") {
    return value;
  }
  throw schemaError('provider runtime must be "client", "server", or "both"');
}
function parseRuntimeInput(value, fallback = "auto") {
  if (value === void 0) return fallback;
  if (value === "auto" || value === "client" || value === "server") {
    return value;
  }
  throw schemaError('runtime must be "auto", "client", or "server"');
}
function parseSampleRate(value, field) {
  if (value === void 0) return void 0;
  if (typeof value !== "number" || value < 0 || value > 1) {
    throw schemaError(`${field} must be a number between 0 and 1`);
  }
  return value;
}
function parseBooleanOption(value, field) {
  if (value === void 0) return void 0;
  if (typeof value !== "boolean") {
    throw schemaError(`${field} must be a boolean`);
  }
  return value;
}
function parseStringList(value, field) {
  if (value === void 0) return void 0;
  if (!Array.isArray(value)) {
    throw schemaError(`${field} must be an array`);
  }
  for (const item of value) {
    if (typeof item !== "string") {
      throw schemaError(`${field} items must be strings`);
    }
  }
  return value;
}
function normalizeFeatureToggle(value, parseObject) {
  if (value === void 0 || value === false) return void 0;
  if (value === true) return { enabled: true };
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw schemaError("feature must be a boolean or object");
  }
  return parseObject(value);
}
function parseSentryFeatures(input) {
  if (input === void 0) return void 0;
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw schemaError("features must be an object");
  }
  const raw = input;
  const tracing = normalizeFeatureToggle(raw.tracing, (o) => ({
    enabled: parseBooleanOption(o.enabled, "tracing.enabled") ?? true,
    tracesSampleRate: parseSampleRate(o.tracesSampleRate, "tracing.tracesSampleRate"),
    tracePropagationTargets: parseStringList(
      o.tracePropagationTargets,
      "tracing.tracePropagationTargets"
    )
  }));
  const replay = normalizeFeatureToggle(raw.replay, (o) => ({
    enabled: parseBooleanOption(o.enabled, "replay.enabled") ?? true,
    replaysSessionSampleRate: parseSampleRate(
      o.replaysSessionSampleRate,
      "replay.replaysSessionSampleRate"
    ),
    replaysOnErrorSampleRate: parseSampleRate(
      o.replaysOnErrorSampleRate,
      "replay.replaysOnErrorSampleRate"
    ),
    maskAllText: parseBooleanOption(o.maskAllText, "replay.maskAllText"),
    blockAllMedia: parseBooleanOption(o.blockAllMedia, "replay.blockAllMedia")
  }));
  const profiling = normalizeFeatureToggle(raw.profiling, (o) => ({
    enabled: parseBooleanOption(o.enabled, "profiling.enabled") ?? true,
    profilesSampleRate: parseSampleRate(
      o.profilesSampleRate,
      "profiling.profilesSampleRate"
    )
  }));
  const logs = normalizeFeatureToggle(raw.logs, (o) => ({
    enabled: parseBooleanOption(o.enabled, "logs.enabled") ?? true
  }));
  const reactRouter = normalizeFeatureToggle(raw.reactRouter, (o) => {
    const mode = o.mode;
    if (mode !== void 0 && mode !== "framework" && mode !== "library") {
      throw schemaError('reactRouter.mode must be "framework" or "library"');
    }
    return {
      enabled: parseBooleanOption(o.enabled, "reactRouter.enabled") ?? true,
      mode: mode ?? "framework",
      useInstrumentationAPI: parseBooleanOption(
        o.useInstrumentationAPI,
        "reactRouter.useInstrumentationAPI"
      ) ?? true
    };
  });
  const features = {};
  if (tracing?.enabled !== false) features.tracing = tracing;
  if (replay?.enabled !== false) features.replay = replay;
  if (profiling?.enabled !== false) features.profiling = profiling;
  if (logs?.enabled !== false) features.logs = logs;
  if (reactRouter?.enabled !== false) features.reactRouter = reactRouter;
  return Object.keys(features).length > 0 ? features : void 0;
}
function isSentryFeatureEnabled(feature) {
  if (feature === void 0 || feature === false) return false;
  if (feature === true) return true;
  return feature.enabled !== false;
}
function resolveTracingOptions(feature) {
  if (!isSentryFeatureEnabled(feature)) return void 0;
  if (feature === true) return { enabled: true };
  return feature;
}
function resolveReplayOptions(feature) {
  if (!isSentryFeatureEnabled(feature)) return void 0;
  if (feature === true) return { enabled: true };
  return feature;
}
function resolveProfilingOptions(feature) {
  if (!isSentryFeatureEnabled(feature)) return void 0;
  if (feature === true) return { enabled: true };
  return feature;
}
function resolveLogsOptions(feature) {
  if (!isSentryFeatureEnabled(feature)) return void 0;
  if (feature === true) return { enabled: true };
  return feature;
}
function resolveReactRouterOptions(feature) {
  if (!isSentryFeatureEnabled(feature)) return void 0;
  if (feature === true) return { enabled: true, mode: "framework" };
  return feature;
}
function isSentryLibraryMode(features) {
  const reactRouter = resolveReactRouterOptions(features?.reactRouter);
  return reactRouter?.mode === "library";
}
var init_chunk_NS7PDIZV = __esm({
  "dist/chunk-NS7PDIZV.js"() {
    "use strict";
  }
});

// dist/chunk-HMLY7DHA.js
var __typeError, __accessCheck, __privateGet, __privateAdd, __privateSet, __privateMethod;
var init_chunk_HMLY7DHA = __esm({
  "dist/chunk-HMLY7DHA.js"() {
    "use strict";
    __typeError = (msg) => {
      throw TypeError(msg);
    };
    __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
    __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
    __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
    __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
    __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
  }
});

// dist/chunk-E3WLJCN5.js
function isErrorEventKind(kind) {
  return kind === "error" || kind === "unhandled_rejection" || kind === "route_error" || kind === "resource_error";
}
function isLogEventKind(kind) {
  return kind === "log" || kind === "message" || kind === "custom";
}
var init_chunk_E3WLJCN5 = __esm({
  "dist/chunk-E3WLJCN5.js"() {
    "use strict";
  }
});

// dist/chunk-5PAWZIQQ.js
function registerReactRouterLibraryTracingHooks(hooks) {
  libraryHooks = hooks;
}
function getReactRouterSentryHydrationInstrumentations() {
  const clientInstrumentation = frameworkTracing?.clientInstrumentation;
  return clientInstrumentation ? [clientInstrumentation] : [];
}
function getReactRouterSentryHydrationProps() {
  return {
    instrumentations: getReactRouterSentryHydrationInstrumentations()
  };
}
async function loadFrameworkReactRouterTracingIntegration(options) {
  try {
    const mod = await import("@sentry/react-router");
    const factory = mod.reactRouterTracingIntegration;
    if (typeof factory !== "function") return void 0;
    const integration = factory({
      useInstrumentationAPI: options.useInstrumentationAPI ?? true
    });
    if (integration && typeof integration === "object" && "clientInstrumentation" in integration) {
      frameworkTracing = integration;
    } else {
      frameworkTracing = null;
    }
    return integration;
  } catch {
    console.warn(
      "[telemetry] React Router framework tracing requires @sentry/react-router."
    );
    return void 0;
  }
}
async function loadLibraryReactRouterTracingIntegration() {
  const hooks = libraryHooks;
  if (!hooks) return void 0;
  try {
    const mod = await import("@sentry/react");
    const factory = mod.reactRouterV7BrowserTracingIntegration;
    if (typeof factory !== "function") return void 0;
    return factory({
      useEffect: hooks.useEffect,
      useLocation: hooks.useLocation,
      useNavigationType: hooks.useNavigationType,
      matchRoutes: hooks.matchRoutes,
      ...hooks.createRoutesFromChildren ? { createRoutesFromChildren: hooks.createRoutesFromChildren } : {}
    });
  } catch {
    console.warn(
      "[telemetry] React Router library tracing requires @sentry/react."
    );
    return void 0;
  }
}
async function exportReactRouterSentryServerInstrumentations() {
  try {
    const mod = await import("@sentry/react-router");
    const create = mod.createSentryServerInstrumentation;
    if (typeof create === "function") {
      const instrumentation = create();
      return instrumentation ? [instrumentation] : [];
    }
  } catch {
  }
  console.warn(
    "[telemetry] Server React Router instrumentations require @sentry/react-router."
  );
  return [];
}
function mergeIntegrations(...lists) {
  const merged = lists.flatMap((list) => list ?? []);
  return merged.length > 0 ? merged : void 0;
}
async function loadBrowserIntegration(exportName) {
  try {
    const mod = await import("@sentry/browser");
    const factory = mod[exportName];
    if (typeof factory === "function") return factory;
  } catch {
  }
  console.warn(
    `[telemetry] Sentry feature requires @sentry/browser export "${exportName}", but it was not available at runtime.`
  );
  return void 0;
}
async function loadNodeProfilingIntegration() {
  try {
    const mod = await lazyImport("@sentry/profiling-node");
    const factory = mod.nodeProfilingIntegration;
    if (typeof factory === "function") return factory;
  } catch {
  }
  console.warn(
    '[telemetry] Sentry server profiling requires "@sentry/profiling-node", but it was not available at runtime.'
  );
  return void 0;
}
async function buildSentryInitOptions(config, runtime) {
  const options = {
    dsn: config.dsn,
    environment: config.environment,
    release: config.release,
    ...config.initOptions
  };
  const integrations = [
    ...config.initOptions?.integrations ?? []
  ];
  const features = config.features;
  if (!features) {
    if (integrations.length > 0) options.integrations = integrations;
    return options;
  }
  if (runtime === "client") {
    const tracing = resolveTracingOptions(features.tracing);
    const reactRouter = resolveReactRouterOptions(features.reactRouter);
    let routingIntegrationAdded = false;
    if (reactRouter) {
      if (reactRouter.mode === "framework") {
        const rrIntegration = await loadFrameworkReactRouterTracingIntegration(
          reactRouter
        );
        if (rrIntegration) {
          integrations.push(rrIntegration);
          routingIntegrationAdded = true;
        }
      } else {
        const rrIntegration = await loadLibraryReactRouterTracingIntegration();
        if (rrIntegration) {
          integrations.push(rrIntegration);
          routingIntegrationAdded = true;
        }
      }
    }
    if (tracing) {
      if (!routingIntegrationAdded) {
        const browserTracingIntegration = await loadBrowserIntegration(
          "browserTracingIntegration"
        );
        if (browserTracingIntegration) {
          integrations.push(
            browserTracingIntegration({
              tracePropagationTargets: tracing.tracePropagationTargets ?? [
                "localhost",
                /^\//
              ]
            })
          );
        }
      }
      if (options.tracesSampleRate === void 0) {
        options.tracesSampleRate = tracing.tracesSampleRate ?? 0.1;
      }
    }
    const replay = resolveReplayOptions(features.replay);
    if (replay) {
      const replayIntegration = await loadBrowserIntegration("replayIntegration");
      if (replayIntegration) {
        integrations.push(
          replayIntegration({
            maskAllText: replay.maskAllText,
            blockAllMedia: replay.blockAllMedia
          })
        );
      }
      if (options.replaysSessionSampleRate === void 0) {
        options.replaysSessionSampleRate = replay.replaysSessionSampleRate ?? 0.1;
      }
      if (options.replaysOnErrorSampleRate === void 0) {
        options.replaysOnErrorSampleRate = replay.replaysOnErrorSampleRate ?? 1;
      }
    }
    const profiling = resolveProfilingOptions(features.profiling);
    if (profiling) {
      const browserProfilingIntegration = await loadBrowserIntegration(
        "browserProfilingIntegration"
      );
      if (browserProfilingIntegration) {
        integrations.push(browserProfilingIntegration());
      }
      if (options.profilesSampleRate === void 0) {
        options.profilesSampleRate = profiling.profilesSampleRate ?? 0.1;
      }
    }
  } else {
    const tracing = resolveTracingOptions(features.tracing);
    if (tracing && options.tracesSampleRate === void 0) {
      options.tracesSampleRate = tracing.tracesSampleRate ?? 0.1;
    }
    const profiling = resolveProfilingOptions(features.profiling);
    if (profiling) {
      const nodeProfilingIntegration = await loadNodeProfilingIntegration();
      if (nodeProfilingIntegration) {
        integrations.push(nodeProfilingIntegration());
      }
      if (options.profilesSampleRate === void 0) {
        options.profilesSampleRate = profiling.profilesSampleRate ?? 0.1;
      }
    }
  }
  const logs = resolveLogsOptions(features.logs);
  if (logs && options.enableLogs === void 0) {
    options.enableLogs = true;
  }
  const merged = mergeIntegrations(integrations);
  if (merged) options.integrations = merged;
  return options;
}
async function loadServerSentry() {
  try {
    return await import("@sentry/node");
  } catch (importError) {
    try {
      const { createRequire } = await import("module");
      const require2 = createRequire(import.meta.url);
      return require2("@sentry/node");
    } catch {
      throw importError;
    }
  }
}
async function loadSentryModule(runtime, registry) {
  const registeredClient = registry.getRegistered(runtime);
  if (registeredClient) return registeredClient;
  const cachedClient = registry.getLoaded(runtime);
  if (cachedClient) return cachedClient;
  try {
    const mod = runtime === "server" ? await loadServerSentry() : await import("@sentry/browser");
    registry.setLoaded(runtime, mod);
    return mod;
  } catch (error) {
    const moduleId = runtime === "server" ? "@sentry/node" : "@sentry/browser";
    throw new Error(
      `[telemetry] Sentry provider on ${runtime} could not load ${moduleId}. Pass Sentry({ client, server }) or install the matching @sentry/* peer. { cause: ${error instanceof Error ? error.message : String(error)} }`
    );
  }
}
function sentryInitKey(config, runtime) {
  return `${runtime}:${config.id ?? "sentry"}`;
}
function hasSentryDsn(config, Sentry, registry, runtime) {
  const existingClient = Sentry.getClient?.();
  const usingInjectedClient = registry.getRegistered(runtime) !== null;
  return Boolean(config.dsn ?? existingClient?.getOptions().dsn ?? usingInjectedClient);
}
async function ensureSentryInitialized(config, runtime, registry) {
  if (config.enabled === false) return null;
  const key = sentryInitKey(config, runtime);
  const existing = initPromises.get(key);
  if (existing) {
    await existing;
    return getSentryModule(runtime, registry);
  }
  const promise = (async () => {
    const Sentry = await loadSentryModule(runtime, registry);
    if (!hasSentryDsn(config, Sentry, registry, runtime)) {
      console.warn(
        `[telemetry:${config.id ?? "sentry"}] Sentry needs "dsn" or a pre-initialized client.`
      );
      return;
    }
    const sdkClient = Sentry.getClient?.();
    if (!sdkClient && config.dsn) {
      const initOptions = await buildSentryInitOptions(config, runtime);
      Sentry.init?.(initOptions);
    }
  })();
  initPromises.set(key, promise);
  await promise;
  return getSentryModule(runtime, registry);
}
async function getSentryModule(runtime, registry) {
  try {
    return await loadSentryModule(runtime, registry);
  } catch {
    return null;
  }
}
var frameworkTracing, libraryHooks, lazyImport, initPromises;
var init_chunk_5PAWZIQQ = __esm({
  "dist/chunk-5PAWZIQQ.js"() {
    "use strict";
    init_chunk_NS7PDIZV();
    frameworkTracing = null;
    libraryHooks = null;
    lazyImport = new Function(
      "moduleId",
      "return import(moduleId);"
    );
    initPromises = /* @__PURE__ */ new Map();
  }
});

// dist/setup/sentry-warm.js
var sentry_warm_exports = {};
__export(sentry_warm_exports, {
  warmConfiguredSentry: () => warmConfiguredSentry
});
function sentryConfigs(providers) {
  return providers.filter(
    (p) => p.type === "sentry" && p.enabled !== false
  );
}
async function warmConfiguredSentry(client, providerConfigs, registry) {
  for (const config of sentryConfigs(providerConfigs)) {
    if (isSentryLibraryMode(config.features)) continue;
    const rr = resolveReactRouterOptions(config.features?.reactRouter);
    if (client.runtime === "client" && rr?.mode === "framework") {
      await loadFrameworkReactRouterTracingIntegration(rr);
    }
    await ensureSentryInitialized(config, client.runtime, registry);
  }
}
var init_sentry_warm = __esm({
  "dist/setup/sentry-warm.js"() {
    "use strict";
    init_chunk_5PAWZIQQ();
    init_chunk_NS7PDIZV();
  }
});

// dist/chunk-HJEDKA46.js
function getReactRouterLibrarySentryConfig() {
  return libraryModeSentryConfig;
}
var libraryModeSentryConfig;
var init_chunk_HJEDKA46 = __esm({
  "dist/chunk-HJEDKA46.js"() {
    "use strict";
    libraryModeSentryConfig = null;
  }
});

// dist/chunk-MZO2PZN6.js
import { useEffect } from "react";
import { createRoutesFromChildren, matchRoutes, useNavigationType, useLocation } from "react-router";
async function initReactRouterLibrarySentry(hooks, registry) {
  const config = getReactRouterLibrarySentryConfig();
  if (!config) {
    console.warn(
      '[telemetry] No library-mode Sentry config. Use Sentry({ features: { reactRouter: { mode: "library" } } }).'
    );
    return;
  }
  if (hooks) {
    registerReactRouterLibraryTracingHooks(hooks);
  }
  if (!registry) {
    throw new Error(
      "[telemetry] initReactRouterLibrarySentry requires a SentryClientRegistry from telemetry.initClient().reactRouter.initLibrarySentry or pass registry explicitly."
    );
  }
  await ensureSentryInitialized(config, "client", registry);
}
var init_chunk_MZO2PZN6 = __esm({
  "dist/chunk-MZO2PZN6.js"() {
    "use strict";
    init_chunk_HJEDKA46();
    init_chunk_5PAWZIQQ();
  }
});

// dist/setup/react-router-init.js
var react_router_init_exports = {};
__export(react_router_init_exports, {
  buildReactRouterClientExtras: () => buildReactRouterClientExtras,
  buildReactRouterServerExtras: () => buildReactRouterServerExtras
});
function planUsesSentry(configs) {
  return configs.some((p) => p.type === "sentry" && p.enabled !== false);
}
function buildReactRouterClientExtras(plan, registry) {
  if (plan.platform.id !== "react-router" || !planUsesSentry(plan.providerConfigs)) {
    return void 0;
  }
  const hasLibrary = plan.providerConfigs.some(
    (p) => p.type === "sentry" && isSentryLibraryMode(p.features)
  );
  return {
    hydrationProps: getReactRouterSentryHydrationProps(),
    initLibrarySentry: hasLibrary ? (hooks) => initReactRouterLibrarySentry(hooks, registry) : void 0
  };
}
function buildReactRouterServerExtras(plan) {
  if (plan.platform.id !== "react-router" || !planUsesSentry(plan.providerConfigs)) {
    return void 0;
  }
  return {
    serverInstrumentations: exportReactRouterSentryServerInstrumentations
  };
}
var init_react_router_init = __esm({
  "dist/setup/react-router-init.js"() {
    "use strict";
    init_chunk_MZO2PZN6();
    init_chunk_5PAWZIQQ();
    init_chunk_NS7PDIZV();
  }
});

// dist/chunk-MYRHBMRO.js
var plugins = /* @__PURE__ */ new Map();
function registerProviderPlugin(type, create) {
  plugins.set(type, create);
}
function createProviderFromPlugin(config, runtime, ctx) {
  const create = plugins.get(config.type);
  if (!create) {
    throw new Error(
      `[telemetry] No provider plugin registered for type "${config.type}". Import the provider subpath (e.g. @komerce/telemetry/providers/sentry) when using createTelemetry with Sentry().`
    );
  }
  return create(config, runtime, ctx);
}

// dist/chunk-FPWC44CF.js
var callbackRegistry = /* @__PURE__ */ new Map();
function registerCallbackProvider(id, handler) {
  callbackRegistry.set(id, handler);
  return () => callbackRegistry.delete(id);
}
function createCallbackProvider(id) {
  return {
    id,
    send(event) {
      const handler = callbackRegistry.get(id);
      if (!handler) {
        console.warn(
          `[telemetry] callback provider "${id}" has no registered handler. Use registerCallbackProvider().`
        );
        return;
      }
      handler(event);
    }
  };
}
registerProviderPlugin(
  "callback",
  (config, _runtime) => createCallbackProvider(config.id)
);

// dist/chunk-MF77Y724.js
init_chunk_NS7PDIZV();
function resolveProviderConfigs(providers) {
  if (!providers || providers.length === 0) {
    return [DEFAULT_CONSOLE_PROVIDER];
  }
  return providers;
}
var DEFAULT_CONSOLE_PROVIDER = {
  type: "console",
  level: "error",
  runtime: "both"
};
var CONSOLE_LEVELS = /* @__PURE__ */ new Set(["debug", "info", "warn", "error"]);
var HTTP_METHODS = /* @__PURE__ */ new Set(["POST", "PUT"]);
function parseHeaders(value) {
  if (value === void 0) return void 0;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw schemaError("headers must be an object");
  }
  const out = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val !== "string") {
      throw schemaError("headers values must be strings");
    }
    out[key] = val;
  }
  return out;
}
function parseBatch(value) {
  if (value === void 0) return void 0;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw schemaError("batch must be an object");
  }
  const raw = value;
  const maxSize = raw.maxSize;
  const flushIntervalMs = raw.flushIntervalMs;
  if (typeof maxSize !== "number" || maxSize <= 0 || !Number.isInteger(maxSize)) {
    throw schemaError("batch.maxSize must be a positive integer");
  }
  if (typeof flushIntervalMs !== "number" || flushIntervalMs <= 0 || !Number.isInteger(flushIntervalMs)) {
    throw schemaError("batch.flushIntervalMs must be a positive integer");
  }
  return { maxSize, flushIntervalMs };
}
function parseCoreProviderConfig(input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw schemaError("provider must be an object");
  }
  const raw = input;
  const type = raw.type;
  if (type === "console") {
    const level = raw.level ?? "error";
    if (!CONSOLE_LEVELS.has(level)) {
      throw schemaError('console level must be "debug", "info", "warn", or "error"');
    }
    return {
      type: "console",
      id: assertOptionalString(raw.id, "id"),
      level,
      runtime: parseProviderRuntime(raw.runtime)
    };
  }
  if (type === "http") {
    const method = raw.method ?? "POST";
    if (!HTTP_METHODS.has(method)) {
      throw schemaError('http method must be "POST" or "PUT"');
    }
    const timeoutMs = raw.timeoutMs;
    if (timeoutMs !== void 0 && (typeof timeoutMs !== "number" || timeoutMs <= 0 || !Number.isInteger(timeoutMs))) {
      throw schemaError("timeoutMs must be a positive integer");
    }
    return {
      type: "http",
      id: assertOptionalString(raw.id, "id"),
      endpoint: assertHttpUrl(raw.endpoint, "endpoint"),
      method,
      headers: parseHeaders(raw.headers),
      timeoutMs,
      runtime: parseProviderRuntime(raw.runtime),
      batch: parseBatch(raw.batch)
    };
  }
  if (type === "callback") {
    return {
      type: "callback",
      id: assertNonEmptyString(raw.id, "id"),
      runtime: parseProviderRuntime(raw.runtime)
    };
  }
  throw schemaError(`unknown provider type: ${String(type)}`);
}
var SENTRY_LEVELS = /* @__PURE__ */ new Set(["fatal", "error", "warning", "info", "debug"]);
function parseSentryProviderConfig(input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw schemaError("provider must be an object");
  }
  const raw = input;
  if (raw.type !== "sentry") {
    throw schemaError('provider type must be "sentry"');
  }
  const level = raw.level;
  if (level !== void 0 && !SENTRY_LEVELS.has(level)) {
    throw schemaError("sentry level is invalid");
  }
  const dsn = raw.dsn;
  if (dsn !== void 0) {
    assertHttpUrl(dsn, "dsn");
  }
  const initOptions = raw.initOptions;
  if (initOptions !== void 0 && (typeof initOptions !== "object" || initOptions === null || Array.isArray(initOptions))) {
    throw schemaError("initOptions must be an object");
  }
  return {
    type: "sentry",
    id: assertOptionalString(raw.id, "id"),
    dsn,
    environment: assertOptionalString(raw.environment, "environment"),
    release: assertOptionalString(raw.release, "release"),
    enabled: assertBoolean(raw.enabled, "enabled") ?? true,
    level,
    runtime: parseProviderRuntime(raw.runtime),
    features: parseSentryFeatures(raw.features),
    initOptions
  };
}
function parseProviderConfig(input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new Error("[telemetry] provider must be an object");
  }
  const type = input.type;
  if (type === "sentry") {
    return parseSentryProviderConfig(input);
  }
  return parseCoreProviderConfig(input);
}
function parseProviderConfigs(input) {
  if (input === void 0) {
    return resolveProviderConfigs(void 0);
  }
  if (!Array.isArray(input)) {
    throw new Error("[telemetry] providers must be an array");
  }
  return resolveProviderConfigs(input.map(parseProviderConfig));
}
var ENVIRONMENTS = /* @__PURE__ */ new Set(["development", "staging", "production"]);
function parseBreadcrumbs(value) {
  if (value === void 0) return void 0;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw schemaError("breadcrumbs must be an object");
  }
  const raw = value;
  const maxSize = raw.maxSize === void 0 ? void 0 : typeof raw.maxSize === "number" && raw.maxSize >= 1 ? Math.floor(raw.maxSize) : (() => {
    throw schemaError("breadcrumbs.maxSize must be a number >= 1");
  })();
  return {
    enabled: raw.enabled === void 0 ? void 0 : assertBoolean(raw.enabled, "breadcrumbs.enabled"),
    maxSize
  };
}
function parseContext(value) {
  if (value === void 0) return void 0;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw schemaError("context must be an object");
  }
  const raw = value;
  return {
    userId: assertOptionalString(raw.userId, "context.userId"),
    sessionId: assertOptionalString(raw.sessionId, "context.sessionId"),
    route: assertOptionalString(raw.route, "context.route"),
    tags: raw.tags,
    extra: raw.extra
  };
}
function parseTelemetryConfig(input) {
  const environment = input.environment;
  if (environment !== void 0 && !ENVIRONMENTS.has(environment)) {
    throw schemaError('environment must be "development", "staging", or "production"');
  }
  return {
    appId: assertNonEmptyString(input.appId, "appId"),
    runtime: parseRuntimeInput(input.runtime),
    environment,
    release: assertOptionalString(input.release, "release"),
    sampleRate: assertSampleRate(input.sampleRate, "sampleRate"),
    captureGlobalErrors: assertBoolean(input.captureGlobalErrors, "captureGlobalErrors"),
    breadcrumbs: parseBreadcrumbs(input.breadcrumbs),
    providers: parseProviderConfigs(input.providers),
    context: parseContext(input.context)
  };
}

// dist/chunk-C3P4NIXG.js
function mergeTelemetryConfig(base, override, runtime) {
  const appId = override?.appId ?? base?.appId;
  if (!appId) {
    throw new Error("[telemetry] DI config requires appId on config or client/server override");
  }
  return parseTelemetryConfig({
    ...base,
    ...override,
    appId,
    runtime: override?.runtime ?? runtime ?? base?.runtime,
    providers: override?.providers ?? base?.providers,
    context: { ...base?.context, ...override?.context }
  });
}

// dist/chunk-J7WUGCRA.js
var TELEMETRY_CLIENT_TOKEN = /* @__PURE__ */ Symbol.for("@komerce/telemetry.client");
var TELEMETRY_SERVER_TOKEN = /* @__PURE__ */ Symbol.for("@komerce/telemetry.server");
function createModuleFromRegistry(registry) {
  const { injection } = registry.schema;
  return {
    tokens: {
      client: injection.clientKey,
      server: injection.serverKey,
      clientSymbol: TELEMETRY_CLIENT_TOKEN,
      serverSymbol: TELEMETRY_SERVER_TOKEN
    },
    registry,
    getClient: () => registry.getClient(),
    getServer: () => registry.getServer(),
    resolveBindings() {
      const out = {};
      for (const [key, client] of registry.getBindings()) {
        if (typeof key === "string") out[key] = client;
      }
      return out;
    }
  };
}

// dist/chunk-D5CG5D33.js
init_chunk_NS7PDIZV();
var FRAMEWORKS = /* @__PURE__ */ new Set([
  "react",
  "react-router",
  "vue2",
  "vue3",
  "nuxt",
  "angular",
  "generic"
]);
var INJECTION_SCOPES = /* @__PURE__ */ new Set(["singleton", "request"]);
var DEFAULT_INJECTION = {
  clientKey: "telemetry.client",
  serverKey: "telemetry.server",
  scope: "singleton"
};
function parseInjection(input) {
  if (!input) return { ...DEFAULT_INJECTION };
  const scope = input.scope ?? DEFAULT_INJECTION.scope;
  if (!INJECTION_SCOPES.has(scope)) {
    throw schemaError('injection.scope must be "singleton" or "request"');
  }
  return {
    clientKey: input.clientKey ?? DEFAULT_INJECTION.clientKey,
    serverKey: input.serverKey ?? DEFAULT_INJECTION.serverKey,
    scope
  };
}
function parsePartialConfig(input) {
  if (!input) return void 0;
  return { ...input };
}
function parseTelemetryDiSchema(input) {
  const framework = input.framework ?? "generic";
  if (!FRAMEWORKS.has(framework)) {
    throw schemaError("invalid framework adapter");
  }
  const config = input.config ? parseTelemetryConfig(input.config) : void 0;
  const client = parsePartialConfig(input.client);
  const server = parsePartialConfig(input.server);
  if (!config && !client && !server) {
    throw schemaError("Provide at least one of: config, client, or server");
  }
  return {
    framework,
    config,
    client,
    server,
    runtime: input.runtime,
    ssr: input.ssr ?? false,
    injection: parseInjection(input.injection)
  };
}

// dist/chunk-SP2BSAUW.js
function isFlatModuleInput(input) {
  return "appId" in input && !("config" in input);
}
function normalizeSetupInput(input) {
  if (!isFlatModuleInput(input)) {
    return input;
  }
  const {
    appId,
    environment,
    release,
    sampleRate,
    captureGlobalErrors,
    breadcrumbs,
    providers,
    runtime,
    ssr,
    injection,
    context,
    client,
    server
  } = input;
  const sharedConfig = {
    appId,
    environment,
    release,
    sampleRate,
    captureGlobalErrors,
    breadcrumbs,
    providers,
    context,
    runtime
  };
  return {
    framework: "generic",
    config: sharedConfig,
    client: client ? { ...sharedConfig, ...client, appId } : void 0,
    server: server ? { ...sharedConfig, ...server, appId } : void 0,
    runtime,
    ssr: ssr ?? false,
    injection
  };
}
function platformIdToAdapter(id) {
  return id === "browser" ? "generic" : id;
}
function createModuleShell(ctx) {
  const di = normalizeSetupInput(ctx.plan.moduleInput);
  const schema = parseTelemetryDiSchema({
    ...di,
    framework: platformIdToAdapter(ctx.plan.platform.id)
  });
  const instances = /* @__PURE__ */ new Map();
  const syncInstances = () => {
    const client = ctx.getClient();
    const server = ctx.getServer();
    instances.clear();
    if (client) {
      instances.set(TELEMETRY_CLIENT_TOKEN, client);
      instances.set(schema.injection.clientKey, client);
    }
    if (server) {
      instances.set(TELEMETRY_SERVER_TOKEN, server);
      instances.set(schema.injection.serverKey, server);
    }
  };
  const registry = {
    schema,
    getClient: () => {
      syncInstances();
      return instances.get(schema.injection.clientKey) ?? instances.get(TELEMETRY_CLIENT_TOKEN);
    },
    getServer: () => {
      syncInstances();
      return instances.get(schema.injection.serverKey) ?? instances.get(TELEMETRY_SERVER_TOKEN);
    },
    getBindings: () => {
      syncInstances();
      return instances;
    },
    resolve: (token = TELEMETRY_CLIENT_TOKEN) => {
      syncInstances();
      return instances.get(token);
    }
  };
  return {
    ...createModuleFromRegistry(registry)
  };
}

// dist/chunk-6V25AIZN.js
function isBrowserEnvironment() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}
function isNodeEnvironment() {
  return typeof process !== "undefined" && Boolean(process.versions?.node) && !isBrowserEnvironment();
}
function detectRuntime() {
  if (isBrowserEnvironment()) return "client";
  if (isNodeEnvironment()) return "server";
  return "server";
}
function resolveRuntime(input = "auto") {
  if (input === "auto") return detectRuntime();
  return input;
}

// dist/chunk-XZ6P2BTT.js
init_chunk_HMLY7DHA();
var _registered;
var _loaded;
var SentryClientRegistry = class {
  constructor() {
    __privateAdd(this, _registered, {
      client: null,
      server: null
    });
    __privateAdd(this, _loaded, {
      client: null,
      server: null
    });
  }
  register(client, runtime = "client") {
    __privateGet(this, _registered)[runtime] = client;
    __privateGet(this, _loaded)[runtime] = client;
    return () => {
      __privateGet(this, _registered)[runtime] = null;
      __privateGet(this, _loaded)[runtime] = null;
    };
  }
  getRegistered(runtime) {
    return __privateGet(this, _registered)[runtime];
  }
  getLoaded(runtime) {
    return __privateGet(this, _loaded)[runtime];
  }
  setLoaded(runtime, client) {
    __privateGet(this, _loaded)[runtime] = client;
  }
};
_registered = /* @__PURE__ */ new WeakMap();
_loaded = /* @__PURE__ */ new WeakMap();
function toErrorPayload(error) {
  if (error instanceof Error) {
    return {
      name: error.name || "Error",
      message: error.message || String(error),
      stack: error.stack,
      cause: error.cause
    };
  }
  if (typeof error === "string") {
    return { name: "Error", message: error };
  }
  if (error && typeof error === "object" && "message" in error) {
    const record = error;
    return {
      name: String(record.name ?? "Error"),
      message: String(record.message ?? "Unknown error"),
      stack: typeof record.stack === "string" ? record.stack : void 0
    };
  }
  return { name: "Error", message: String(error) };
}
function createEventId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}
function baseFields(kind, base) {
  return {
    id: createEventId(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    runtime: base.runtime,
    kind,
    framework: base.framework,
    context: base.context
  };
}
function messageLevelToTelemetryLevel(level) {
  if (level === "warning") return "warn";
  return level;
}
function buildErrorEvent(kind, error, base, options = {}) {
  return {
    ...baseFields(kind, base),
    error,
    componentStack: options.componentStack,
    routeId: options.routeId,
    handled: options.handled,
    metadata: options.metadata
  };
}
function buildResourceErrorEvent(message, base, metadata) {
  return {
    ...baseFields("resource_error", base),
    error: { name: "ResourceError", message },
    metadata,
    handled: false
  };
}
function buildLogEvent(level, message, base, attributes) {
  return {
    ...baseFields("log", base),
    message,
    level,
    attributes
  };
}
function buildMessageEvent(message, level, base, attributes) {
  return {
    ...baseFields("message", base),
    message,
    level: messageLevelToTelemetryLevel(level),
    attributes
  };
}
function buildCustomEvent(name, message, base, metadata) {
  return {
    ...baseFields("custom", base),
    message,
    level: "info",
    attributes: { name, ...metadata },
    metadata
  };
}

// dist/chunk-U5P4CMYN.js
init_chunk_E3WLJCN5();
function resolveConsoleMethod(configured, eventLevel, isError) {
  if (isError) {
    if (eventLevel === "warn") return "warn";
    return configured === "debug" || configured === "info" ? "error" : configured ?? "error";
  }
  switch (eventLevel) {
    case "trace":
    case "debug":
      return "debug";
    case "warn":
      return "warn";
    case "error":
    case "fatal":
      return "error";
    default:
      return configured === "error" ? "info" : configured ?? "info";
  }
}
function createConsoleProvider(config) {
  const id = config.id ?? "console";
  const configuredLevel = config.level ?? "error";
  return {
    id,
    send(event) {
      const payload = JSON.stringify(event, null, 2);
      const isError = isErrorEventKind(event.kind);
      const method = resolveConsoleMethod(configuredLevel, event.level, isError);
      if (isLogEventKind(event.kind)) {
        const prefix = `[telemetry:${id}] ${event.kind}`;
        console[method](prefix, event.message, event.attributes ?? {});
        return;
      }
      switch (method) {
        case "debug":
          console.debug(`[telemetry:${id}]`, payload);
          break;
        case "info":
          console.info(`[telemetry:${id}]`, payload);
          break;
        case "warn":
          console.warn(`[telemetry:${id}]`, event.error?.message ?? event.message, event);
          break;
        default:
          console.error(`[telemetry:${id}]`, event.error?.message ?? event.message, event);
      }
    }
  };
}
function Console(config = {}) {
  return {
    id: config.id ?? "console",
    type: "console",
    toProviderConfig: () => ({
      type: "console",
      level: config.level ?? "error",
      runtime: config.runtime ?? "both",
      id: config.id
    })
  };
}

// dist/chunk-ONQ6YPZX.js
init_chunk_E3WLJCN5();
var fallbackStore = null;
var nodeStore = null;
function getFallbackStore() {
  if (!fallbackStore) {
    let current;
    fallbackStore = {
      getStore: () => current,
      run: (context, fn) => {
        const prev = current;
        current = context;
        try {
          return fn();
        } finally {
          current = prev;
        }
      }
    };
  }
  return fallbackStore;
}
function getNodeStore() {
  if (!nodeStore) {
    const getBuiltinModule = process.getBuiltinModule;
    const asyncHooks = getBuiltinModule?.("async_hooks");
    if (asyncHooks?.AsyncLocalStorage) {
      const als = new asyncHooks.AsyncLocalStorage();
      nodeStore = {
        getStore: () => als.getStore(),
        run: (context, fn) => als.run(context, fn)
      };
      return nodeStore;
    }
    nodeStore = getFallbackStore();
  }
  return nodeStore;
}
function activeStore() {
  return isNodeEnvironment() ? getNodeStore() : getFallbackStore();
}
function getRequestContext() {
  return activeStore().getStore();
}
registerProviderPlugin(
  "console",
  (config, _runtime) => createConsoleProvider(config)
);
function createProviderFromConfig(config, runtime, ctx) {
  return createProviderFromPlugin(config, runtime, ctx);
}
function getProviderRuntimeScope(config) {
  return config.runtime ?? "both";
}
function providerMatchesRuntime(config, active) {
  const scope = getProviderRuntimeScope(config);
  if (scope === "both") return true;
  return scope === active;
}
function eventToBreadcrumb(event) {
  if (!isLogEventKind(event.kind) || !event.message) return null;
  return {
    timestamp: event.timestamp,
    category: typeof event.attributes?.category === "string" ? event.attributes.category : event.kind,
    message: event.message,
    level: event.level,
    data: event.attributes
  };
}
var BreadcrumbBuffer = class {
  constructor(maxSize = 50) {
    this.entries = [];
    this.maxSize = Math.max(1, maxSize);
  }
  push(entry) {
    this.entries.push(entry);
    while (this.entries.length > this.maxSize) {
      this.entries.shift();
    }
  }
  pushFromEvent(event) {
    const crumb = eventToBreadcrumb(event);
    if (crumb) this.push(crumb);
  }
  snapshot() {
    return [...this.entries];
  }
  clear() {
    this.entries.length = 0;
  }
};
var TelemetryClient = class {
  constructor(options) {
    this.defaultFramework = "browser";
    const {
      runtimeProviders,
      runtime: runtimeInput,
      sentryRegistry,
      ...configInput
    } = options;
    this.config = parseTelemetryConfig(configInput);
    this.runtime = resolveRuntime(
      runtimeInput ?? this.config.runtime
    );
    const providerCtx = {
      runtime: this.runtime,
      sentryRegistry: sentryRegistry ?? new SentryClientRegistry()
    };
    const activeConfigs = this.config.providers.filter(
      (p) => providerMatchesRuntime(p, this.runtime)
    );
    const fromSchema = activeConfigs.map(
      (c) => createProviderFromConfig(c, this.runtime, providerCtx)
    );
    this.providers = [...fromSchema, ...runtimeProviders ?? []];
    if (this.providers.length === 0) {
      throw new Error(
        "[telemetry] At least one provider is required for this runtime. Pass providers in createTelemetry() or use Console()."
      );
    }
    this.baseContext = {
      appId: this.config.appId,
      environment: this.config.environment,
      release: this.config.release,
      runtime: this.runtime,
      ...this.config.context
    };
    const breadcrumbConfig = this.config.breadcrumbs;
    this.breadcrumbsEnabled = breadcrumbConfig?.enabled !== false;
    this.breadcrumbs = new BreadcrumbBuffer(breadcrumbConfig?.maxSize ?? 50);
  }
  get isClient() {
    return this.runtime === "client";
  }
  get isServer() {
    return this.runtime === "server";
  }
  setFramework(framework) {
    this.defaultFramework = framework;
  }
  setContext(partial) {
    Object.assign(this.baseContext, partial);
  }
  /** Attach per-request SSR context (URL, route, request id) on the server */
  setRequestContext(partial) {
    if (partial.url) this.baseContext.url = partial.url;
    if (partial.route) this.baseContext.route = partial.route;
    if (partial.userAgent) this.baseContext.userAgent = partial.userAgent;
    if (partial.requestId) {
      this.baseContext.tags = {
        ...this.baseContext.tags,
        request_id: partial.requestId
      };
    }
  }
  setUser(userId, tags) {
    this.baseContext.userId = userId;
    if (tags) {
      this.baseContext.tags = { ...this.baseContext.tags, ...tags };
    }
  }
  /** Record a breadcrumb without sending to providers */
  addBreadcrumb(message, options) {
    if (!this.breadcrumbsEnabled) return;
    this.breadcrumbs.push({
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      message,
      category: options?.category,
      level: options?.level ?? "info",
      data: options?.data
    });
  }
  captureError(error, options = {}) {
    this.dispatch("error", error, options);
  }
  captureUnhandledRejection(reason, options = {}) {
    this.dispatch("unhandled_rejection", reason, {
      ...options,
      handled: false
    });
  }
  captureRouteError(error, routeContext, options = {}) {
    this.dispatch("route_error", error, {
      ...options,
      framework: options.framework ?? "react-router",
      routeId: routeContext.routeId,
      metadata: { ...options.metadata, route: routeContext.route }
    });
    if (routeContext.route) {
      this.baseContext.route = routeContext.route;
    }
  }
  captureResourceError(event) {
    if (this.runtime !== "client") return;
    const target = event.target;
    const src = target ? target.src ?? target.src ?? target.href : void 0;
    const eventRecord = buildResourceErrorEvent(
      event.message || `Failed to load resource: ${src ?? "unknown"}`,
      this.eventBase(),
      { tagName: target?.tagName, src }
    );
    void this.emit(eventRecord, { sample: true });
  }
  /** Structured log — sent to all providers; also stored in the breadcrumb buffer */
  log(level, message, attributes) {
    const eventRecord = buildLogEvent(level, message, this.eventBase(), attributes);
    void this.emit(eventRecord, { buffer: true });
  }
  /** One-line message — sent to all providers */
  captureMessage(message, level = "info", extra) {
    const eventRecord = buildMessageEvent(
      message,
      level,
      this.eventBase(),
      extra
    );
    void this.emit(eventRecord, { buffer: true });
  }
  /** Named custom event (maps to kind `custom`) */
  captureCustom(name, message, metadata) {
    const eventRecord = buildCustomEvent(name, message, this.eventBase(), metadata);
    void this.emit(eventRecord, { buffer: true });
  }
  async flush() {
    await Promise.all(
      this.providers.map((p) => p.flush?.()).filter(Boolean)
    );
  }
  eventBase() {
    return {
      runtime: this.runtime,
      framework: this.defaultFramework,
      context: this.buildContext()
    };
  }
  dispatch(kind, error, options) {
    const eventRecord = buildErrorEvent(
      kind,
      toErrorPayload(error),
      this.eventBase(),
      options
    );
    if (this.breadcrumbsEnabled) {
      eventRecord.breadcrumbs = this.breadcrumbs.snapshot();
    }
    void this.emit(eventRecord, { sample: true });
  }
  async emit(event, options = {}) {
    if (options.sample && !this.shouldSample()) return;
    if (options.buffer && this.breadcrumbsEnabled && isLogEventKind(event.kind)) {
      this.breadcrumbs.pushFromEvent(event);
    }
    await this.sendToProviders(event);
  }
  buildContext() {
    const requestCtx = getRequestContext();
    const ctx = {
      appId: this.baseContext.appId ?? this.config.appId,
      environment: this.baseContext.environment,
      release: this.baseContext.release,
      runtime: this.runtime,
      userId: this.baseContext.userId,
      sessionId: this.baseContext.sessionId,
      route: this.baseContext.route ?? requestCtx?.route,
      tags: this.baseContext.tags,
      extra: this.baseContext.extra
    };
    if (this.runtime === "client" && typeof window !== "undefined") {
      ctx.url = this.baseContext.url ?? window.location.href;
      ctx.userAgent = this.baseContext.userAgent ?? navigator.userAgent;
    } else if (requestCtx) {
      ctx.url = this.baseContext.url ?? requestCtx.url;
      ctx.userAgent = this.baseContext.userAgent ?? requestCtx.userAgent;
      ctx.route = ctx.route ?? requestCtx.route;
    } else {
      ctx.url = this.baseContext.url;
      ctx.userAgent = this.baseContext.userAgent;
    }
    return ctx;
  }
  shouldSample() {
    const rate = this.config.sampleRate ?? 1;
    if (rate >= 1) return true;
    if (rate <= 0) return false;
    return Math.random() < rate;
  }
  async sendToProviders(event) {
    await Promise.allSettled(
      this.providers.map((provider) => provider.send(event))
    );
  }
};
function initTelemetry(options) {
  return new TelemetryClient(options);
}
function initClientTelemetry(options) {
  return initTelemetry({ ...options, runtime: "client" });
}
function initServerTelemetry(options) {
  return initTelemetry({ ...options, runtime: "server" });
}

// dist/chunk-VGCBO773.js
var boundClient;
function unbindClient() {
  boundClient = void 0;
}

// dist/chunk-TQFQR4EA.js
var boundServer;
function unbindServer() {
  boundServer = void 0;
}

// dist/chunk-OTOUBIDD.js
init_chunk_HMLY7DHA();
function attachClientErrorListeners(client) {
  if (typeof window === "undefined") {
    return () => void 0;
  }
  const onError = (event) => {
    const target = event.target;
    if (target && target !== window && target.tagName) {
      client.captureResourceError(event);
      return;
    }
    client.captureError(event.error ?? event.message, {
      framework: "browser",
      handled: false,
      metadata: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        source: "window.error"
      }
    });
  };
  const onRejection = (event) => {
    client.captureUnhandledRejection(event.reason, {
      metadata: { source: "window.unhandledrejection" }
    });
  };
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
function attachServerErrorListeners(client) {
  if (typeof process === "undefined" || !process.on) {
    return () => void 0;
  }
  const onUncaught = (error) => {
    client.captureError(error, {
      handled: false,
      metadata: { source: "process.uncaughtException" }
    });
  };
  const onRejection = (reason) => {
    client.captureUnhandledRejection(reason, {
      metadata: { source: "process.unhandledRejection" }
    });
  };
  process.on("uncaughtException", onUncaught);
  process.on("unhandledRejection", onRejection);
  return () => {
    process.off("uncaughtException", onUncaught);
    process.off("unhandledRejection", onRejection);
  };
}
function registerRuntimeProviders(options, sentryRegistry) {
  if (options?.handlers) {
    for (const [id, handler] of Object.entries(options.handlers)) {
      registerCallbackProvider(id, handler);
    }
  }
  if (options?.sentry?.client) sentryRegistry.register(options.sentry.client, "client");
  if (options?.sentry?.server) sentryRegistry.register(options.sentry.server, "server");
}
function platformIdToAdapter2(id) {
  return id === "browser" ? "generic" : id;
}
function mapFramework(adapter) {
  if (!adapter || adapter === "generic") return "browser";
  if (adapter === "browser") return "browser";
  return adapter;
}
function createRuntimeFromPlan(plan, runtime) {
  const di = normalizeSetupInput(plan.moduleInput);
  const merged = mergeTelemetryConfig(
    di.config,
    runtime === "client" ? di.client : di.server,
    runtime
  );
  const client = runtime === "client" ? initClientTelemetry({ ...merged, sentryRegistry: plan.sentryRegistry }) : initServerTelemetry({ ...merged, sentryRegistry: plan.sentryRegistry });
  client.setFramework(
    mapFramework(di.framework ?? platformIdToAdapter2(plan.platform.id))
  );
  return client;
}
var defaultTelemetryPlatform = {
  id: "browser",
  buildModule(ctx) {
    return createModuleShell(ctx);
  }
};
function resolveProviderDefinitions(providers, runtimeOptions, sentryRegistry) {
  registerRuntimeProviders(runtimeOptions, sentryRegistry);
  if (!providers?.length) {
    return void 0;
  }
  const injectionContext = {
    sentryRegistry,
    registerCallback: registerCallbackProvider
  };
  for (const definition of providers) {
    definition.inject?.(injectionContext);
  }
  return providers.map((definition) => definition.toProviderConfig());
}
function buildTelemetryPlan(input, runtimeOptions) {
  const platform = input.platform ?? defaultTelemetryPlatform;
  const { platform: _p, providers: providerDefinitions, ...rest } = input;
  const sentryRegistry = new SentryClientRegistry();
  let providerConfigs = resolveProviderDefinitions(
    providerDefinitions,
    runtimeOptions,
    sentryRegistry
  );
  if (!providerConfigs?.length) {
    providerConfigs = [{ ...DEFAULT_CONSOLE_PROVIDER }];
  }
  const moduleInput = {
    ...rest,
    providers: providerConfigs,
    ssr: rest.ssr ?? platform.defaultSsr ?? false,
    captureGlobalErrors: rest.captureGlobalErrors ?? false
  };
  return {
    platform,
    moduleInput,
    providerConfigs,
    runtimeOptions,
    sentryRegistry
  };
}
function planExpectsClient(plan) {
  const di = normalizeSetupInput(plan.moduleInput);
  if (di.client !== void 0) return true;
  if (plan.moduleInput.runtime === "server") return false;
  if (di.ssr) return true;
  if (di.server !== void 0 && di.client === void 0) return false;
  return true;
}
function planExpectsServer(plan) {
  const di = normalizeSetupInput(plan.moduleInput);
  if (di.server !== void 0) return true;
  if (plan.moduleInput.runtime === "client") return false;
  return Boolean(di.ssr);
}
function planHasSentryProvider(configs) {
  return configs.some((p) => p.type === "sentry" && p.enabled !== false);
}
function planUsesReactRouterSentry(platformId, configs) {
  return platformId === "react-router" && planHasSentryProvider(configs);
}
async function warmSentryIfConfigured(client, plan) {
  if (!planHasSentryProvider(plan.providerConfigs)) return;
  const { warmConfiguredSentry: warmConfiguredSentry2 } = await Promise.resolve().then(() => (init_sentry_warm(), sentry_warm_exports));
  await warmConfiguredSentry2(client, plan.providerConfigs, plan.sentryRegistry);
}
async function loadReactRouterClientExtras(plan) {
  if (!planUsesReactRouterSentry(plan.platform.id, plan.providerConfigs)) {
    return void 0;
  }
  const { buildReactRouterClientExtras: buildReactRouterClientExtras2 } = await Promise.resolve().then(() => (init_react_router_init(), react_router_init_exports));
  return buildReactRouterClientExtras2(plan, plan.sentryRegistry);
}
async function loadReactRouterServerExtras(plan) {
  if (!planUsesReactRouterSentry(plan.platform.id, plan.providerConfigs)) {
    return void 0;
  }
  const { buildReactRouterServerExtras: buildReactRouterServerExtras2 } = await Promise.resolve().then(() => (init_react_router_init(), react_router_init_exports));
  return buildReactRouterServerExtras2(plan);
}
var _client;
var _server;
var _module;
var _TelemetryHandleImpl_instances;
var buildModule_fn;
var TelemetryHandleImpl = class {
  constructor(plan) {
    __privateAdd(this, _TelemetryHandleImpl_instances);
    __privateAdd(this, _client);
    __privateAdd(this, _server);
    __privateAdd(this, _module);
    this.plan = plan;
    registerRuntimeProviders(plan.runtimeOptions, plan.sentryRegistry);
  }
  get module() {
    return __privateMethod(this, _TelemetryHandleImpl_instances, buildModule_fn).call(this);
  }
  async initClient() {
    if (!planExpectsClient(this.plan)) {
      throw new Error(
        '[telemetry] This configuration has no client runtime (runtime: "server" only).'
      );
    }
    if (!__privateGet(this, _client)) {
      __privateSet(this, _client, createRuntimeFromPlan(this.plan, "client"));
      await warmSentryIfConfigured(__privateGet(this, _client), this.plan);
    }
    const api = __privateGet(this, _client);
    const module = __privateMethod(this, _TelemetryHandleImpl_instances, buildModule_fn).call(this);
    const reactRouter = await loadReactRouterClientExtras(this.plan);
    let detachListeners;
    const handle = this;
    return {
      runtime: "client",
      api,
      module,
      reactRouter,
      listenUnhandledErrors() {
        detachListeners = attachClientErrorListeners(api);
        return detachListeners;
      },
      dispose() {
        detachListeners?.();
        detachListeners = void 0;
        __privateSet(handle, _client, void 0);
        __privateSet(handle, _module, void 0);
        unbindClient();
      }
    };
  }
  async initServer() {
    if (!planExpectsServer(this.plan)) {
      throw new Error(
        "[telemetry] This configuration has no server runtime. Set ssr: true or add server providers."
      );
    }
    if (!__privateGet(this, _server)) {
      __privateSet(this, _server, createRuntimeFromPlan(this.plan, "server"));
      await warmSentryIfConfigured(__privateGet(this, _server), this.plan);
    }
    const api = __privateGet(this, _server);
    const module = __privateMethod(this, _TelemetryHandleImpl_instances, buildModule_fn).call(this);
    const reactRouter = await loadReactRouterServerExtras(this.plan);
    let detachListeners;
    const handle = this;
    return {
      runtime: "server",
      api,
      module,
      reactRouter,
      listenUnhandledErrors() {
        detachListeners = attachServerErrorListeners(api);
        return detachListeners;
      },
      dispose() {
        detachListeners?.();
        detachListeners = void 0;
        __privateSet(handle, _server, void 0);
        __privateSet(handle, _module, void 0);
        unbindServer();
      }
    };
  }
};
_client = /* @__PURE__ */ new WeakMap();
_server = /* @__PURE__ */ new WeakMap();
_module = /* @__PURE__ */ new WeakMap();
_TelemetryHandleImpl_instances = /* @__PURE__ */ new WeakSet();
buildModule_fn = function() {
  if (!__privateGet(this, _module)) {
    const ctx = {
      plan: this.plan,
      getClient: () => __privateGet(this, _client),
      getServer: () => __privateGet(this, _server)
    };
    __privateSet(this, _module, this.plan.platform.buildModule(ctx));
  }
  return __privateGet(this, _module);
};
function createTelemetry(input, runtimeOptions) {
  const plan = buildTelemetryPlan(input, runtimeOptions);
  return new TelemetryHandleImpl(plan);
}

// scripts/fixtures/setup-console.ts
var telemetry = createTelemetry({
  appId: "fixture",
  runtime: "client",
  providers: [Console()]
});
export {
  telemetry
};
