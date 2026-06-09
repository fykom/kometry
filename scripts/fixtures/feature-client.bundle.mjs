// dist/chunk-VGCBO773.js
var boundClient;
var UNBOUND_MESSAGE = "[telemetry] Client runtime is not bound. Call bindClient(init.api) in entry.client after await telemetry.initClient().";
function bindClient(api) {
  boundClient = api;
}
function getClient() {
  if (!boundClient) {
    throw new Error(UNBOUND_MESSAGE);
  }
  return boundClient;
}
function log(level, message, attributes) {
  getClient().log(level, message, attributes);
}

// scripts/fixtures/feature-client.ts
function useFeature(client) {
  bindClient(client);
  log("info", "feature_loaded");
}
export {
  useFeature
};
