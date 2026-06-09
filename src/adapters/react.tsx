import {
  Component,
  type ComponentType,
  type ErrorInfo,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import type { TelemetryClient } from "../core/client.js";
import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryPlatform } from "../platforms/types.js";
import { createModuleShell } from "../setup/module-shell.js";
import type { PlatformBuildContext } from "../setup/platform-context.js";
import { attachReactBindings, type ReactTelemetryBindings } from "./react-di.js";

export interface TelemetryErrorBoundaryProps extends PropsWithChildren {
  client: TelemetryClient;
  fallback?: ReactNode | ((error: Error) => ReactNode);
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface BoundaryState {
  error: Error | null;
}

export class TelemetryErrorBoundary extends Component<
  TelemetryErrorBoundaryProps,
  BoundaryState
> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.client.captureError(error, {
      framework: "react",
      handled: true,
      componentStack: info.componentStack ?? undefined,
    });

    this.props.onError?.(error, info);
  }

  render(): ReactNode {
    const { error } = this.state;
    if (error) {
      const { fallback } = this.props;
      if (typeof fallback === "function") return fallback(error);
      if (fallback !== undefined) return fallback;
      return null;
    }
    return this.props.children;
  }
}

export function withTelemetryErrorBoundary<P extends object>(
  Wrapped: ComponentType<P>,
  boundaryProps: Omit<TelemetryErrorBoundaryProps, "children">,
): ComponentType<P> {
  const WithBoundary = (props: P) => (
    <TelemetryErrorBoundary {...boundaryProps}>
      <Wrapped {...props} />
    </TelemetryErrorBoundary>
  );
  WithBoundary.displayName = `WithTelemetryErrorBoundary(${Wrapped.displayName ?? Wrapped.name ?? "Component"})`;
  return WithBoundary;
}

export interface ReactTelemetryModule extends TelemetryModule, ReactTelemetryBindings {}

export const react: TelemetryPlatform<ReactTelemetryModule> = {
  id: "react",
  buildModule(ctx: PlatformBuildContext<ReactTelemetryModule>) {
    return attachReactBindings(createModuleShell(ctx));
  },
};
