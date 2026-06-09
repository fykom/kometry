import { createTelemetry } from "@komerce/telemetry/setup";
import { Console } from "@komerce/telemetry/providers/console";
import { reactRouter } from "@komerce/telemetry/adapter/react-router";
import { Sentry } from "@komerce/telemetry/providers/sentry/server";

export const telemetry = createTelemetry({
  appId: "shop",
  platform: reactRouter,
  runtime: "server",
  ssr: true,
  providers: [
    Console({ runtime: "server", level: "error" }),
    Sentry({
      dsn: process.env.SENTRY_DSN,
      features: {
        tracing: true,
        reactRouter: { mode: "framework" },
      },
    }),
  ],
});
