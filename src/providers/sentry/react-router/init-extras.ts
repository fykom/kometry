import type {
  ClientInitExtensions,
  ServerInitExtensions,
} from "../../../setup/init-result.js";
import { planUsesReactRouterSentry } from "../../../setup/plan-helpers.js";
import type { InitExtrasContributor, InitExtrasContext } from "../../init-extras/registry.js";
import { isSentryLibraryMode } from "../features.js";
import {
  exportReactRouterSentryServerInstrumentations,
  getReactRouterSentryHydrationProps,
} from "../react-router.js";
import { initReactRouterLibrarySentry } from "./instrumentation.js";

export const sentryReactRouterInitExtrasContributor: InitExtrasContributor = {
  buildClientExtras(ctx: InitExtrasContext): ClientInitExtensions | undefined {
    const { plan } = ctx;
    if (!planUsesReactRouterSentry(plan.platform.id, plan.providerConfigs)) {
      return undefined;
    }

    const hasLibrary = plan.providerConfigs.some(
      (p) => p.type === "sentry" && isSentryLibraryMode(p.features),
    );

    return {
      sentry: {
        reactRouter: {
          hydrationProps: getReactRouterSentryHydrationProps(),
          initLibrarySentry: hasLibrary
            ? (hooks) => initReactRouterLibrarySentry(hooks, plan.sentryRegistry)
            : undefined,
        },
      },
    };
  },

  buildServerExtras(ctx: InitExtrasContext): ServerInitExtensions | undefined {
    const { plan } = ctx;
    if (!planUsesReactRouterSentry(plan.platform.id, plan.providerConfigs)) {
      return undefined;
    }

    return {
      sentry: {
        reactRouter: {
          serverInstrumentations: exportReactRouterSentryServerInstrumentations,
        },
      },
    };
  },
};
