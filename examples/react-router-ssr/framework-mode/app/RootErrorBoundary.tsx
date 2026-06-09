import React from "react";
import type { ClientInitResult } from "@komerce/telemetry";
import { RouteErrorReporter } from "@komerce/telemetry/react-router/adapter";

/** Use in route `ErrorBoundary` export — pass client from entry bootstrap */
export function RootErrorBoundary({
  client,
}: {
  client: ClientInitResult["api"];
}) {
  return (
    <RouteErrorReporter
      client={client}
      fallback={<p>Something went wrong. The error was reported.</p>}
    />
  );
}
