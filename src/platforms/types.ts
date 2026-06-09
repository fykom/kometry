import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryFramework } from "../core/types.js";
import type { PlatformBuildContext } from "../setup/platform-context.js";

export type TelemetryPlatformId = TelemetryFramework;

/** Framework wiring — how errors are captured (React Router, Vue, Nuxt, …) */
export interface TelemetryPlatform<TModule extends TelemetryModule = TelemetryModule> {
  readonly id: TelemetryPlatformId;
  /** Used when `ssr` is omitted from config */
  readonly defaultSsr?: boolean;
  buildModule(ctx: PlatformBuildContext<TModule>): TModule;
}
