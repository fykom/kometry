import type { TelemetryClient } from "../core/client.js";
import type { TelemetryModule } from "../di/define-module.js";
import type { TelemetryPlatform } from "../platforms/types.js";
import { createModuleShell } from "../setup/module-shell.js";
import type { PlatformBuildContext } from "../setup/platform-context.js";
import {
  attachAngularBindings,
  type AngularTelemetryBindings,
} from "./angular-di.js";

/** Minimal Angular ErrorHandler / Injector shapes to avoid requiring @angular/core at build time */
export interface AngularErrorHandler {
  handleError(error: unknown): void;
}

export interface AngularInjector {
  get(token: unknown): unknown;
}

export interface AngularTelemetrySetup {
  client: TelemetryClient;
}

/**
 * Factory for Angular `ErrorHandler` provider.
 */
export function createAngularTelemetryErrorHandler(
  setup: AngularTelemetrySetup,
): (defaultHandler: AngularErrorHandler) => AngularErrorHandler {
  return (defaultHandler: AngularErrorHandler) => {
    const telemetryClient = setup.client;

    return {
      handleError(error: unknown) {
        telemetryClient.captureError(error, {
          framework: "angular",
          handled: true,
          metadata: {
            zone: typeof (globalThis as { Zone?: unknown }).Zone !== "undefined",
          },
        });
        defaultHandler.handleError(error);
      },
    };
  };
}

export class KomerceTelemetryErrorHandler implements AngularErrorHandler {
  constructor(
    private readonly client: TelemetryClient,
    private readonly delegate: AngularErrorHandler,
  ) {}

  handleError(error: unknown): void {
    this.client.setFramework("angular");
    this.client.captureError(error, {
      framework: "angular",
      handled: true,
    });
    this.delegate.handleError(error);
  }
}

export function provideAngularTelemetry(
  client: TelemetryClient,
  delegate: AngularErrorHandler,
): { provide: unknown; useValue: AngularErrorHandler } {
  return {
    provide: delegate,
    useValue: new KomerceTelemetryErrorHandler(client, delegate),
  };
}

export interface AngularTelemetryModule
  extends TelemetryModule,
    AngularTelemetryBindings {}

export const angular: TelemetryPlatform<AngularTelemetryModule> = {
  id: "angular",
  defaultSsr: true,
  buildModule(ctx: PlatformBuildContext<AngularTelemetryModule>) {
    return attachAngularBindings(createModuleShell(ctx));
  },
};
