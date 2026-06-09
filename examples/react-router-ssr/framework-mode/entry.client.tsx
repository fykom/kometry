import { bindClient } from "@komerce/telemetry/client";
import type { ClientInitResult } from "@komerce/telemetry/setup";
import { telemetry } from "./telemetry.client";

export { telemetry };

export const init: ClientInitResult = await telemetry.initClient();

init.listenUnhandledErrors();
bindClient(init.api);

import "./bootstrap.client.js";
