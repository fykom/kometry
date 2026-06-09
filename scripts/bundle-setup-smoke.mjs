import { readFileSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const setupDist = join(root, "dist/setup/index.js");
const distDir = join(root, "dist");

const MAX_SETUP_INDEX_BYTES = 8 * 1024;

const FORBIDDEN = [
  'from "react-router"',
  "from 'react-router'",
  'import "react-router"',
  "import 'react-router'",
  'from "@sentry/',
  "from '@sentry/",
  'import "@sentry/',
  "import '@sentry/",
  'from "react"',
  "from 'react'",
  'import "react"',
  "import 'react'",
  'from "react-dom"',
  "from 'react-dom'",
];

const STATIC_IMPORT_RE =
  /(?:import|export)\s+(?:[\w*{}\s,]+\s+from\s+)?['"]([^'"]+)['"]/g;

function resolveModule(fromFile, spec) {
  if (!spec.startsWith(".")) return null;
  const base = resolve(dirname(fromFile), spec);
  const candidates = [
    base,
    `${base}.js`,
    join(base, "index.js"),
  ];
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
    if (/\bimport\s*\(/.test(code)) {
      // dynamic import() targets are not part of the console-only static graph
    }

    let match;
    STATIC_IMPORT_RE.lastIndex = 0;
    while ((match = STATIC_IMPORT_RE.exec(code)) !== null) {
      const spec = match[1];
      const resolved = resolveModule(file, spec);
      if (resolved) queue.push(resolved);
    }
  }

  return visited;
}

if (!existsSync(setupDist)) {
  console.error("bundle-setup-smoke: run npm run build first");
  process.exit(1);
}

const indexSize = statSync(setupDist).size;
if (indexSize > MAX_SETUP_INDEX_BYTES) {
  console.error(
    `bundle-setup-smoke: dist/setup/index.js is ${indexSize} bytes (max ${MAX_SETUP_INDEX_BYTES})`,
  );
  process.exit(1);
}

const graph = collectSyncGraph(setupDist);
const hits = [];

for (const file of graph) {
  const rel = file.startsWith(root) ? file.slice(root.length + 1) : file;
  if (rel.includes("setup/react-router-init")) {
    hits.push(`static import reaches ${rel}`);
    continue;
  }
  const code = readFileSync(file, "utf8");
  for (const needle of FORBIDDEN) {
    if (code.includes(needle)) {
      hits.push(`${rel}: contains "${needle}"`);
    }
  }
}

if (hits.length > 0) {
  console.error("bundle-setup-smoke: console-only static setup graph violations:");
  for (const h of hits) console.error(`  - ${h}`);
  process.exit(1);
}

console.log(
  `bundle-setup-smoke: OK — setup/index ${indexSize} bytes, ${graph.size} static modules, no Sentry/React Router in graph`,
);
