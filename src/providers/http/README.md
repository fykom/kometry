# HTTP provider

Sends telemetry events to a remote ingest API via `fetch`.

## Definition

```ts
import { Http } from "@komerce/telemetry/providers/http";

Http({
  endpoint: string;
  id?: string;
  method?: "POST" | "PUT";
  headers?: Record<string, string>;
  timeoutMs?: number;
  runtime?: "client" | "server" | "both";
  batch?: {
    maxSize: number;
    flushIntervalMs: number;
  };
});
```

## Behavior

- **Single event mode** (no `batch`): each `send()` issues one `fetch` with the event JSON body.
- **Batch mode**: events buffer until `maxSize` is reached or `flushIntervalMs` elapses; payload is `{ events: TelemetryEvent[] }`. Call `TelemetryClient.flush()` to drain the buffer early.
- Uses `keepalive: true` for browser unload.

## Schema (`type: "http"`)

Validated in `schema/provider-core.ts` (endpoint must be a valid URL).
