import { createTelemetry } from "@komerce/telemetry/setup";
import { Console } from "@komerce/telemetry/providers/console";
import { reactRouter } from "@komerce/telemetry/adapter/react-router";
import { Sentry } from "@komerce/telemetry/providers/sentry/client";
import "@komerce/telemetry/providers/sentry/react-router";

const clientDsn = (import.meta as ImportMeta & { env: { VITE_SENTRY_DSN?: string } })
  .env.VITE_SENTRY_DSN;

export const telemetry = createTelemetry({
  appId: "shop",
  platform: reactRouter,
  runtime: "client",
  ssr: true,
  providers: [
    Console({ level: "error" }),
    Sentry({
      dsn: clientDsn,
      features: {
        tracing: true,
        replay: true,
        logs: true,
        reactRouter: { mode: "framework", useInstrumentationAPI: true },
      },
    }),
  ],
});
