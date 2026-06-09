import { readFileSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");

const MAX_SETUP_INDEX_BYTES = 8 * 1024;

const BASE_FORBIDDEN = [
  'from "react-router"',
  "from 'react-router'",
  'import "react-router"',
  "import 'react-router'",
  'from "react"',
  "from 'react'",
  'import "react"',
  "import 'react'",
  'from "react-dom"',
  "from 'react-dom'",
  "react-router-init",
  "adapters/react-router",
  "node:module",
  "node:async_hooks",
  "node:fs",
  "node:path",
  "worker_threads",
  "diagnostics_channel",
];

const CLIENT_FORBIDDEN = [
  ...BASE_FORBIDDEN,
  "@sentry/node",
  "@sentry/profiling-node",
  'import("@sentry/node")',
  "import('@sentry/node')",
];

const SERVER_FORBIDDEN = [
  ...BASE_FORBIDDEN,
  "@sentry/browser",
  'import("@sentry/browser")',
  "import('@sentry/browser')",
];

const STATIC_IMPORT_RE =
  /(?:import|export)\s+(?:[\w*{}\s,]+\s+from\s+)?['"]([^'"]+)['"]/g;

function resolveModule(fromFile, spec) {
  if (!spec.startsWith(".")) return null;
  const base = resolve(dirname(fromFile), spec);
  const candidates = [base, `${base}.js`, join(base, "index.js")];
  for (const path of candidates) {
    if (existsSync(path)) return path;
  }
  return null;
}

function collectSyncGraph(entryFile) {
  const visited = new Set();
  const queue = [entryFile];

  while (queue.length) {
    const file = queue.pop();
    if (visited.has(file)) continue;
    visited.add(file);

    const code = readFileSync(file, "utf8");
    let match;
    STATIC_IMPORT_RE.lastIndex = 0;
    while ((match = STATIC_IMPORT_RE.exec(code)) !== null) {
      const spec = match[1];
      const resolved = resolveModule(file, spec);
      if (resolved) queue.push(resolved);
      if (spec.includes("chunk-")) {
        const chunkPath = resolve(dirname(file), spec);
        if (existsSync(chunkPath)) queue.push(chunkPath);
      }
    }
  }

  return visited;
}

function rel(file) {
  return file.startsWith(root) ? file.slice(root.length + 1) : file;
}

function assertIsolatedGraph(entryRel, options = {}) {
  const { maxBytes, forbidden = BASE_FORBIDDEN, label = "isolated" } = options;
  const entryFile = join(distDir, entryRel);

  if (!existsSync(entryFile)) {
    console.error(`bundle-entry-smoke: missing ${entryRel} — run npm run build first`);
    process.exit(1);
  }

  if (maxBytes !== undefined) {
    const size = statSync(entryFile).size;
    if (size > maxBytes) {
      console.error(
        `bundle-entry-smoke: ${entryRel} is ${size} bytes (max ${maxBytes})`,
      );
      process.exit(1);
    }
  }

  const graph = collectSyncGraph(entryFile);
  const hits = [];

  for (const file of graph) {
    const fileRel = rel(file);
    const code = readFileSync(file, "utf8");
    for (const needle of forbidden) {
      if (code.includes(needle)) {
        hits.push(`${fileRel}: contains "${needle}"`);
      }
    }
  }

  if (hits.length > 0) {
    console.error(`bundle-entry-smoke: ${label} graph violations for ${entryRel}:`);
    for (const h of hits) console.error(`  - ${h}`);
    process.exit(1);
  }

  console.log(
    `bundle-entry-smoke: OK — ${entryRel} (${graph.size} static modules, ${label})`,
  );
}

function assertReactRouterGraph(entryRel) {
  const entryFile = join(distDir, entryRel);
  if (!existsSync(entryFile)) {
    console.error(`bundle-entry-smoke: missing ${entryRel}`);
    process.exit(1);
  }

  const graph = collectSyncGraph(entryFile);
  const hasSentryRrExtras = [...graph].some((file) => {
    const code = readFileSync(file, "utf8");
    return (
      code.includes("sentryReactRouterInitExtrasContributor") ||
      code.includes("registerInitExtrasContributor") ||
      code.includes("init-extras")
    );
  });

  if (!hasSentryRrExtras) {
    console.error(
      `bundle-entry-smoke: ${entryRel} should include sentry react-router init extras contributor`,
    );
    process.exit(1);
  }

  console.log(
    `bundle-entry-smoke: OK — ${entryRel} includes sentry RR init extras (${graph.size} modules)`,
  );
}

if (!existsSync(join(distDir, "setup/index.js"))) {
  console.error("bundle-entry-smoke: run npm run build first");
  process.exit(1);
}

assertIsolatedGraph("setup/index.js", { maxBytes: MAX_SETUP_INDEX_BYTES });
assertIsolatedGraph("adapters/vue2.js");
assertIsolatedGraph("providers/sentry/client/index.js", {
  forbidden: CLIENT_FORBIDDEN,
  label: "client-only",
});
assertIsolatedGraph("providers/sentry/server/index.js", {
  forbidden: SERVER_FORBIDDEN,
  label: "server-only",
});

assertReactRouterGraph("providers/sentry/react-router/index.js");
