import type { TelemetryClient } from "../core/client.js";
import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryPlan } from "./plan.js";

export interface PlatformBuildContext<TModule extends TelemetryModule = TelemetryModule> {
  readonly plan: TelemetryPlan<TModule>;
  getClient(): TelemetryClient | undefined;
  getServer(): TelemetryClient | undefined;
}
