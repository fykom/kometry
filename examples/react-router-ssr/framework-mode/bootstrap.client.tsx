import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydrationShell } from "./app/hydration.client.js";
import { init, telemetry } from "./entry.client.js";

const { Provider } = telemetry.module;

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <Provider>
        <HydrationShell />
      </Provider>
    </StrictMode>,
  );
});

void init;
