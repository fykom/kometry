import type { TelemetryModule } from "../di/define-module.js";
import { createFrameworkDiBinding } from "../di/framework-bindings.js";
import {
  KomerceTelemetryErrorHandler,
  type AngularErrorHandler,
} from "./angular.js";
import type { TelemetryClient } from "../core/client.js";
import { TELEMETRY_CLIENT_KEY, TELEMETRY_SERVER_KEY } from "../di/tokens.js";

export const ANGULAR_TELEMETRY_CLIENT = TELEMETRY_CLIENT_KEY;
export const ANGULAR_TELEMETRY_SERVER = TELEMETRY_SERVER_KEY;

export interface AngularProviderLike {
  provide: unknown;
  useValue?: unknown;
  useFactory?: (...args: unknown[]) => unknown;
  useClass?: new (...args: unknown[]) => unknown;
  deps?: unknown[];
  multi?: boolean;
}

/** Spread into Angular `providers` after `createTelemetry({ platform: Angular, ... })` */
export function provideTelemetry(
  module: TelemetryModule,
  options?: {
    errorHandler?: { token: unknown; delegate?: AngularErrorHandler };
  },
): AngularProviderLike[] {
  const binding = createFrameworkDiBinding(module.registry);
  const providers: AngularProviderLike[] = [];

  if (binding.kind === "angular") {
    for (const p of binding.providers) {
      providers.push({
        provide: p.provide,
        useValue: p.useValue,
        useFactory: p.useFactory,
        deps: p.deps,
        multi: p.multi,
      });
    }
  }

  const client = module.getClient();
  if (options?.errorHandler?.token && client) {
    const delegate =
      options.errorHandler.delegate ??
      ({ handleError: (e: unknown) => console.error(e) } satisfies AngularErrorHandler);
    providers.push({
      provide: options.errorHandler.token,
      useValue: new KomerceTelemetryErrorHandler(client, delegate),
    });
  }

  return providers;
}

export function injectTelemetryClient(
  injector: { get(token: string): TelemetryClient },
  key: string = ANGULAR_TELEMETRY_CLIENT,
): TelemetryClient {
  return injector.get(key);
}

export interface AngularTelemetryBindings {
  provide: (
    options?: Parameters<typeof provideTelemetry>[1],
  ) => AngularProviderLike[];
  injectClient: typeof injectTelemetryClient;
}

export function attachAngularBindings<T extends TelemetryModule>(
  module: T,
): T & AngularTelemetryBindings {
  return {
    ...module,
    provide: (options) => provideTelemetry(module, options),
    injectClient: injectTelemetryClient,
  };
}
