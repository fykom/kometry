import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryProviderDefinition } from "../providers/types.js";
import type { TelemetryModuleInput } from "./normalize.js";
import type { TelemetryPlatform } from "../platforms/types.js";

export interface CreateTelemetryInput<
  TModule extends TelemetryModule = TelemetryModule,
> extends Omit<TelemetryModuleInput, "providers"> {
  platform?: TelemetryPlatform<TModule>;
  providers?: TelemetryProviderDefinition[];
}
