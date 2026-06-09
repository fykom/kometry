import { bindServer } from "@komerce/telemetry/server";
import type { ServerInitResult } from "@komerce/telemetry/setup";
import { telemetry } from "./telemetry.server";

export { telemetry };

export const init: ServerInitResult = await telemetry.initServer();

init.listenUnhandledErrors();
bindServer(init.api);

export const streamTimeout = 5_000;

/**
 * Wrap your existing `handleRequest` body (e.g. `renderToPipeableStream` + `ServerRouter`).
 */
export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: import("react-router").EntryContext,
) {
  return telemetry.module.runWithReactRouterRequest(request, () => {
    void responseStatusCode;
    void responseHeaders;
    void routerContext;
    return new Response("SSR render goes here", { status: 200 });
  });
}

export async function getServerInstrumentations() {
  return (
    (await init.extensions.sentry?.reactRouter?.serverInstrumentations?.()) ?? []
  );
}
