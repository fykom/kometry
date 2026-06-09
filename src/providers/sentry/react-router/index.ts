import { registerInitExtrasContributor } from "../../init-extras/registry.js";
import { registerReactRouterSentryLoaders } from "../react-router-registry.js";
import {
  loadFrameworkReactRouterTracingIntegration,
  loadLibraryReactRouterTracingIntegration,
} from "../react-router.js";
import { sentryReactRouterInitExtrasContributor } from "./init-extras.js";

registerReactRouterSentryLoaders({
  loadFrameworkReactRouterTracingIntegration,
  loadLibraryReactRouterTracingIntegration,
});

registerInitExtrasContributor(sentryReactRouterInitExtrasContributor);

export {
  getReactRouterSentryHydrationInstrumentations,
  getReactRouterSentryHydrationProps,
  exportReactRouterSentryServerInstrumentations,
  registerReactRouterLibraryTracingHooks,
  getReactRouterLibraryTracingHooks,
  getReactRouterFrameworkTracing,
  type ReactRouterTracingHooks,
  type ReactRouterFrameworkTracingHandle,
} from "../react-router.js";

export {
  initReactRouterLibrarySentry,
  ReactRouterSentryInstrumentation,
} from "./instrumentation.js";

export type {
  ReactRouterClientInitExtras,
  ReactRouterServerInitExtras,
} from "./types.js";
