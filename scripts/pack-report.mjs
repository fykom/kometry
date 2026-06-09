import { execSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const subpaths = [
  ".",
  "./setup",
  "./client",
  "./server",
  "./providers/console",
  "./providers/http",
  "./providers/callback",
  "./providers/sentry/client",
  "./providers/sentry/server",
  "./adapter/react-router",
  "./react-router/adapter",
];

function distFile(exportPath) {
  const map = {
    ".": "dist/index.js",
    "./setup": "dist/setup/index.js",
    "./client": "dist/runtime/client.js",
    "./server": "dist/runtime/server.js",
    "./providers/console": "dist/providers/console/index.js",
    "./providers/http": "dist/providers/http/index.js",
    "./providers/callback": "dist/providers/callback/index.js",
    "./providers/sentry/client": "dist/providers/sentry/client/index.js",
    "./providers/sentry/server": "dist/providers/sentry/server/index.js",
    "./adapter/react-router": "dist/adapters/react-router.js",
    "./react-router/adapter": "dist/adapters/react-router.js",
};
  return join(root, map[exportPath]);
}

console.log("Pack size report (dist/*.js, uncompressed)\n");
console.log("export subpath".padEnd(32), "bytes");
console.log("-".repeat(44));

let total = 0;
for (const sub of subpaths) {
  const path = distFile(sub);
  try {
    const size = statSync(path).size;
    total += size;
    console.log(sub.padEnd(32), String(size).padStart(8));
  } catch {
    console.log(sub.padEnd(32), "MISSING");
  }
}

console.log("-".repeat(44));
console.log("listed subpaths total".padEnd(32), String(total).padStart(8));

try {
  const packList = execSync("npm pack --dry-run --json", {
    cwd: root,
    encoding: "utf8",
  });
  const parsed = JSON.parse(packList);
  const entry = Array.isArray(parsed) ? parsed[0] : parsed;
  const packed = entry?.size ?? entry?.files?.reduce((s, f) => s + f.size, 0);
  if (packed) {
    console.log("\nnpm pack tarball (approx):".padEnd(32), String(packed).padStart(8));
  }
} catch {
  console.log("\n(run `npm run build` before pack:report if files are missing)");
}
