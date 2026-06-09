# Publishing `@komerce/telemetry`

## Pre-release checklist

1. **Version** — bump `package.json` and add a `CHANGELOG.md` section.
2. **Verify locally** (same as `prepublishOnly`):
   ```bash
   npm run build
   npm run typecheck
   npm test
   npm run test:bundle
   npm run pack:report
   ```
3. **E2E** (optional before tag):
   ```bash
   npx playwright install chromium
   npm run test:e2e
   ```
4. **Exports** — every public subpath in `package.json` `exports` must have matching `types` + `import` conditions and built files under `dist/`.
5. **Peers** — `@sentry/*`, `react`, `react-router`, `vue`, `@angular/core` stay optional peerDependencies; apps install what they use.

## npm provenance

`publishConfig.provenance` is enabled. Publish from GitHub Actions (or locally with npm ≥ 10 and a linked OIDC trusted publisher) so npm attaches build provenance:

```yaml
# Example publish job (monorepo root)
- uses: actions/setup-node@v4
  with:
    node-version: "22"
    registry-url: "https://registry.npmjs.org"
- run: npm ci && npm run build --workspace=@komerce/telemetry
- run: npm publish --workspace=@komerce/telemetry --provenance --access public
  env:
    NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

## Repository field

`package.json` includes:

```json
"repository": {
  "type": "git",
  "url": "https://github.com/komerce/telemetry.git"
}
```

Update the URL if the canonical repo moves.

## What ships

`files`: `dist`, `README.md`, `CHANGELOG.md`, `docs` — no `src/`, tests, or examples.

## After publish

- Tag `v0.x.y` on the release commit.
- Update internal consumers (`shop`, etc.) to the new version and remove any temporary `file:` links.
