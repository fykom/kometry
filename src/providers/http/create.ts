import type { HttpProviderConfig } from "../../schema/provider-core.js";
import type { TelemetryEvent, TelemetryProvider } from "../../core/types.js";

export function createHttpProvider(config: HttpProviderConfig): TelemetryProvider {
  const id = config.id ?? "http";

  const sendOne = async (event: TelemetryEvent) => {
    const controller = new AbortController();
    const timeout = config.timeoutMs
      ? setTimeout(() => controller.abort(), config.timeoutMs)
      : undefined;

    try {
      await fetch(config.endpoint, {
        method: config.method ?? "POST",
        headers: {
          "Content-Type": "application/json",
          ...config.headers,
        },
        body: JSON.stringify(event),
        signal: controller.signal,
        keepalive: true,
      });
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  };

  if (!config.batch) {
    return {
      id,
      type: "http",
      send(event: TelemetryEvent) {
        return sendOne(event);
      },
      flush() {
        return Promise.resolve();
      },
    };
  }

  const buffer: TelemetryEvent[] = [];
  let flushInFlight: Promise<void> | undefined;

  const flushBuffer = async () => {
    if (buffer.length === 0) return;
    const batch = buffer.splice(0, buffer.length);
    const controller = new AbortController();
    const timeout = config.timeoutMs
      ? setTimeout(() => controller.abort(), config.timeoutMs)
      : undefined;

    try {
      await fetch(config.endpoint, {
        method: config.method ?? "POST",
        headers: {
          "Content-Type": "application/json",
          ...config.headers,
        },
        body: JSON.stringify({ events: batch }),
        signal: controller.signal,
        keepalive: true,
      });
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  };

  const scheduleFlush = () => {
    if (flushInFlight) return flushInFlight;
    flushInFlight = flushBuffer().finally(() => {
      flushInFlight = undefined;
    });
    return flushInFlight;
  };

  setInterval(() => {
    void scheduleFlush();
  }, config.batch.flushIntervalMs);

  return {
    id,
    type: "http",
    send(event: TelemetryEvent) {
      buffer.push(event);
      if (buffer.length >= config.batch!.maxSize) {
        void scheduleFlush();
      }
    },
    flush() {
      return scheduleFlush();
    },
  };
}
