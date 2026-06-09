/**
 * Client hydration shell (React Router 7 framework mode).
 * Import `init` from `entry.client` after that module has run.
 */
import type { ComponentProps } from "react";
import { HydratedRouter } from "react-router/dom";
import { onHydrationError } from "@komerce/telemetry/react-router/adapter";
import { init } from "../entry.client";

const sentryHydration = init.extensions.sentry?.reactRouter?.hydrationProps;
const sentryInstrumentations = sentryHydration?.instrumentations ?? [];

type HydratedRouterProps = ComponentProps<typeof HydratedRouter>;

/**
 * Wire into your framework client entry after SSR markup is ready.
 * Pass your app's `router` / `context` per React Router docs.
 */
export function HydrationShell({
  onError: routerOnError,
  instrumentations: routerInstrumentations = [],
  ...rest
}: HydratedRouterProps) {
  const reportHydrationError = onHydrationError({ client: init.api });

  return (
    <HydratedRouter
      {...rest}
      instrumentations={[
        ...((sentryInstrumentations as HydratedRouterProps["instrumentations"]) ??
          []),
        ...(routerInstrumentations ?? []),
      ]}
      onError={(error, info) => {
        reportHydrationError(error, info);
        routerOnError?.(error, info);
      }}
    />
  );
}
