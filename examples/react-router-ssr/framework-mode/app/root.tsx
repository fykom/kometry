import { Outlet } from "react-router";
import type { ReactRouterTelemetryModule } from "@komerce/telemetry/adapter/react-router";
import { init, telemetry } from "../entry.client";
import { RootErrorBoundary } from "./RootErrorBoundary";

/** Root route component — wrap the tree with `telemetry.module.Provider` after `initClient()`. */
export default function Root() {
  const module = telemetry.module as ReactRouterTelemetryModule;
  const { Provider } = module;

  return (
    <Provider>
      <Outlet />
    </Provider>
  );
}

/** Export from the root route module for React Router framework mode. */
export function ErrorBoundary() {
  return <RootErrorBoundary client={init.api} />;
}
