import type { TelemetryClient } from "../core/client.js";
import type { TelemetryDiConfig } from "../schema/di.js";

/** Minimal registry surface used by framework DI helpers and `TelemetryModule`. */
export interface TelemetryBindingsSource {
  readonly schema: TelemetryDiConfig;
  getClient(): TelemetryClient | undefined;
  getServer(): TelemetryClient | undefined;
  getBindings(): ReadonlyMap<string | symbol, TelemetryClient>;
  resolve?(token: string | symbol): TelemetryClient | undefined;
}
