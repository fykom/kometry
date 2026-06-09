# Console provider

Logs telemetry events to the browser or Node console. This is the **default** provider when `providers` is omitted or empty.

## Definition

```ts
import { Console } from "@komerce/telemetry/providers/console";

Console({
  id?: string;
  level?: "debug" | "info" | "warn" | "error";  // default "error"
  runtime?: "client" | "server" | "both";       // default "both"
});
```

## Schema (`type: "console"`)

| Field | Description |
|-------|-------------|
| `level` | Console method used for output (`error` prints message + full event object) |
| `runtime` | Which telemetry client(s) attach this provider |

## Runtime

`createConsoleProvider` implements `TelemetryProvider.send` only — no `start`, `flush`, or batching.

## Files

- `definition.ts` — `Console()` builder
- `create.ts` — `createConsoleProvider`
- `index.ts` — public exports for this package
