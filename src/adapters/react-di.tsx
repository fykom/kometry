import {
  createContext,
  useContext,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import type { TelemetryClient } from "../core/client.js";
import type { TelemetryModule } from "../di/define-module.js";
import { TelemetryErrorBoundary } from "./react.js";

export interface TelemetryProviderProps extends PropsWithChildren {
  telemetry: TelemetryModule;
  fallback?: ReactNode;
}

const TelemetryModuleContext = createContext<TelemetryModule | null>(null);

export function TelemetryProvider({
  children,
  telemetry,
  fallback,
}: TelemetryProviderProps): ReactNode {
  const client = telemetry.getClient();
  if (!client) {
    throw new Error(
      "[telemetry] TelemetryProvider requires telemetry.initClient() before render.",
    );
  }

  return (
    <TelemetryModuleContext.Provider value={telemetry}>
      <TelemetryErrorBoundary client={client} fallback={fallback}>
        {children}
      </TelemetryErrorBoundary>
    </TelemetryModuleContext.Provider>
  );
}

export function useTelemetryModule(): TelemetryModule {
  const mod = useContext(TelemetryModuleContext);
  if (!mod) {
    throw new Error("useTelemetryModule must be used within TelemetryProvider");
  }
  return mod;
}

export function useTelemetry(runtime: "client" | "server" = "client"): TelemetryClient {
  const mod = useTelemetryModule();
  const client = runtime === "server" ? mod.getServer() : mod.getClient();
  if (!client) {
    throw new Error(`No telemetry instance for runtime "${runtime}"`);
  }
  return client;
}

export interface ReactTelemetryBindings {
  Provider: (props: Omit<TelemetryProviderProps, "telemetry">) => ReactNode;
  useTelemetry: typeof useTelemetry;
  useTelemetryModule: typeof useTelemetryModule;
}

/** Attach React context DI to a module from `createTelemetry` → `init.module` */
export function attachReactBindings<T extends TelemetryModule>(
  module: T,
): T & ReactTelemetryBindings {
  function Provider(props: Omit<TelemetryProviderProps, "telemetry">): ReactNode {
    return <TelemetryProvider telemetry={module} {...props} />;
  }

  return {
    ...module,
    Provider,
    useTelemetry,
    useTelemetryModule,
  };
}
