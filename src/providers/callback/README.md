# Callback provider

Forwards events to an in-process handler. Useful for bridging to Datadog, custom analytics, or tests.

## Definition

```ts
import { Callback } from "@komerce/telemetry/providers/callback";

// In telemetry.config.ts (createTelemetry providers):
Callback({
  id: "datadog-bridge",
  runtime: "client",
  handler: (event) => { /* forward */ },
});
```

## Runtime

`createCallbackProvider(id)` looks up the handler registered during `inject()`. If missing, logs a warning and drops the event.

`registerCallbackProvider` is used internally from `Callback({ handler })` — prefer passing `handler` on the definition.

## Files

- `definition.ts` — `Callback()` builder
- `create.ts` — `createCallbackProvider`, `registerCallbackProvider`
- `index.ts` — public exports
