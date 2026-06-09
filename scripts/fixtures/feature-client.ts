import { bindClient, log } from "@komerce/telemetry/client";

export function useFeature(client: { captureMessage: (m: string) => void }) {
  bindClient(client as never);
  log("info", "feature_loaded");
}
