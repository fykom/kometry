import { createTelemetry } from "@komerce/telemetry/setup";
import { Console } from "@komerce/telemetry/providers/console";

export const telemetry = createTelemetry({
  appId: "fixture",
  runtime: "client",
  providers: [Console()],
});
