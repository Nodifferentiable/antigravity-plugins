# Contributing to `antigravity-plugins`

Thanks for contributing! `antigravity-plugins` coordinates the `1 + 4` suite catalog, cross-platform installer, cross-plugin playbooks, and engineering standard while keeping every spoke repository clean and self-contained.

## Branching Model

| Branch | Role | Protection |
| :--- | :--- | :--- |
| `main` | Stable released code (`vX.Y.Z` tags) | Protected: PR + passing Linux/macOS/Windows CI required; no direct push or force-push |
| `dev` | Active integration branch | Default target for feature/fix PRs |
| `feat/*`, `fix/*`, `docs/*` | Short-lived topic branches branched from `dev` | Deleted after PR merge |

## Submitting a Pull Request

1. Branch off `dev`:
   ```bash
   git checkout dev && git pull origin dev
   git checkout -b feat/your-topic
   ```
2. Make your edits and run the full verification suite locally:
   ```bash
   npm test
   npm run catalog:check
   node scripts/suite.mjs doctor --json
   ```
   This verifies:
   - `test/suite-cli.test.mjs` — CLI presets, alias matching, strict URL allowlist, isolated bare-Git `install`/`update`/`uninstall`/`self-install`, missing-Python skip behavior, and `doctor --json` schema;
   - `test/privacy-and-integrity.test.mjs` — Zero emails/secrets/personal paths, zero-overhead `plugin.json` validation, catalog schema, SVG validity, Markdown relative links, and LF-only `.sh` line endings.
3. Keep `registry/suite-catalog.json` synchronized with spoke `plugin.json` manifests (versions, IDs, `mcpServerName`, and repo URLs).
4. Open a PR targeting **`dev`**.

## Release Flow (Maintainers)

1. Verify spoke versions in `registry/suite-catalog.json`, update `version` in `package.json` and `plugin.json`, add `## [X.Y.Z] - YYYY-MM-DD` to `CHANGELOG.md`, and run `npm test`.
2. Merge `dev` -> `main` via PR.
3. Tag `main` (`vX.Y.Z`) and push the tag.
