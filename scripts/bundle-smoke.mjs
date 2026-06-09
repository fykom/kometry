import * as esbuild from "esbuild";
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const featureEntry = join(root, "scripts/fixtures/feature-client.ts");
const outfile = join(root, "scripts/fixtures/feature-client.bundle.mjs");
const clientRuntime = join(root, "dist/runtime/client.js");

const MAX_CLIENT_RUNTIME_BYTES = 8 * 1024;

await esbuild.build({
  entryPoints: [featureEntry],
  bundle: true,
  outfile,
  format: "esm",
  platform: "browser",
  packages: "external",
  alias: {
    "@komerce/telemetry/client": clientRuntime,
  },
});

const code = readFileSync(outfile, "utf8");
const forbidden = [
  "@sentry/browser",
  "@sentry/node",
  "@sentry/react",
  "@sentry/react-router",
  "registerSentryClient",
  'Symbol.for("@komerce/telemetry.sentry-state")',
];

const hits = forbidden.filter((needle) => code.includes(needle));
if (hits.length > 0) {
  console.error("bundle-smoke: feature chunk must not include:", hits.join(", "));
  process.exit(1);
}

const clientSize = statSync(clientRuntime).size;
if (clientSize > MAX_CLIENT_RUNTIME_BYTES) {
  console.error(
    `bundle-smoke: dist/runtime/client.js is ${clientSize} bytes (max ${MAX_CLIENT_RUNTIME_BYTES})`,
  );
  process.exit(1);
}

console.log(
  `bundle-smoke: OK — client facade ${clientSize} bytes, feature chunk has no Sentry strings`,
);
