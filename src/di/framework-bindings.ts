import type { TelemetryBindingsSource } from "./bindings-source.js";
import type { TelemetryDiConfig } from "../schema/di.js";
import type { TelemetryClient } from "../core/client.js";

export interface AngularDiProviderDescriptor {
  provide: string | symbol;
  useValue?: TelemetryClient;
  useFactory?: () => TelemetryClient;
  deps?: (string | symbol)[];
  multi?: boolean;
}

export interface ReactDiBinding {
  registry: TelemetryBindingsSource;
  getClient: () => TelemetryClient | undefined;
  getServer: () => TelemetryClient | undefined;
}

export interface VueDiBinding {
  registry: TelemetryBindingsSource;
  provides: Array<{ key: string | symbol; client: TelemetryClient }>;
}

export interface NuxtDiBinding {
  registry: TelemetryBindingsSource;
  provides: Array<{ key: string; client: TelemetryClient }>;
}

export type FrameworkDiBinding =
  | { kind: "angular"; providers: AngularDiProviderDescriptor[]; registry: TelemetryBindingsSource }
  | { kind: "react"; binding: ReactDiBinding }
  | { kind: "react-router"; binding: ReactDiBinding }
  | { kind: "vue2"; binding: VueDiBinding }
  | { kind: "vue3"; binding: VueDiBinding }
  | { kind: "nuxt"; binding: NuxtDiBinding }
  | { kind: "generic"; registry: TelemetryBindingsSource };

function buildProvides(registry: TelemetryBindingsSource, schema: TelemetryDiConfig) {
  const provides: Array<{ key: string | symbol; client: TelemetryClient }> = [];
  const client = registry.getClient();
  const server = registry.getServer();
  if (client) provides.push({ key: schema.injection.clientKey, client });
  if (server) provides.push({ key: schema.injection.serverKey, client: server });
  return provides;
}

export function createFrameworkDiBinding(
  registry: TelemetryBindingsSource,
): FrameworkDiBinding {
  const { framework, injection } = registry.schema;

  switch (framework) {
    case "angular": {
      const providers: AngularDiProviderDescriptor[] = [];
      const client = registry.getClient();
      const server = registry.getServer();
      if (client) {
        providers.push({ provide: injection.clientKey, useValue: client });
      }
      if (server) {
        providers.push({ provide: injection.serverKey, useValue: server });
      }
      return { kind: "angular", providers, registry };
    }
    case "react":
    case "react-router":
      return {
        kind: framework,
        binding: {
          registry,
          getClient: () => registry.getClient(),
          getServer: () => registry.getServer(),
        },
      };
    case "vue2":
    case "vue3":
      return {
        kind: framework,
        binding: {
          registry,
          provides: buildProvides(registry, registry.schema),
        },
      };
    case "nuxt":
      return {
        kind: "nuxt",
        binding: {
          registry,
          provides: buildProvides(registry, registry.schema).map((p) => ({
            key: String(p.key),
            client: p.client,
          })),
        },
      };
    default:
      return { kind: "generic", registry };
  }
}

export function createFrameworkDiBindingFromSchema(
  registry: TelemetryBindingsSource,
): FrameworkDiBinding {
  return createFrameworkDiBinding(registry);
}
