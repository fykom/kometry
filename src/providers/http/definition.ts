import type { HttpProviderConfig } from "../../schema/provider-core.js";
import { createHttpProvider } from "./create.js";
import { registerProviderPlugin } from "../plugins/registry.js";
import type { TelemetryProviderDefinition } from "../types.js";

registerProviderPlugin("http", (config, _runtime) =>
  createHttpProvider(config as HttpProviderConfig),
);

export function Http(config: Omit<HttpProviderConfig, "type">): TelemetryProviderDefinition {
  return {
    id: config.id ?? "http",
    type: "http",
    toProviderConfig: () => ({ type: "http", ...config }),
  };
}
