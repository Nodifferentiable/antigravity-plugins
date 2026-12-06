# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `main` / `0.1.x` | :white_check_mark: |

## Security Architecture

`antigravity-plugins` acts as the zero-dependency hub and installer for the `1 + 4` suite without introducing third-party packages or background daemon overhead:

- **Zero runtime dependencies**: Pure Node.js `>=20` ESM CLI (`scripts/suite.mjs`) using only built-in `node:*` modules (`package.json` has zero `dependencies`).
- **Zero-overhead meta-plugin**: `plugin.json` mounts no MCP servers, no hooks, and no always-on rules — only `skills/antigravity-suite/SKILL.md`.
- **Strict remote repository allowlist**: In default remote mode, `scripts/suite.mjs` accepts only `https://github.com/antigravity-plugins/<repo>.git` URLs (plus legacy `Nodifferentiable/<repo>.git` redirects) and invokes `git clone` via `execFileSync` / `spawnSync` with `--` argument separation and no shell interpolation. Local bare Git URLs require explicit `--allow-local-git` opt-in for isolated testing.
- **Safe Windows Python probing**: Filters out Windows Store `WindowsApps` stub shims when checking for Python `>= 3.10` and `tkinter`.
- **Spoke-level enforcement**: Individual spokes retain their own strict boundaries (`agy-github` 4-tier `PreToolUse` + OS-keyring OAuth; `agy-cua-desktop` self/vault isolation + `commandExecutionPolicy: off` subagent isolation).

## 2-Minute Independent Audit

1. **Inspect process spawning & URL checks**:
   ```bash
   rg "spawnSync|execFileSync|fetch\(|https://" scripts/
   ```
   Verify all remote clone targets pass the `Nodifferentiable` GitHub allowlist and only `localhost` Antigravity Language Server RPCs are called during optional hot-refresh.
2. **Run offline integrity & CLI tests**:
   ```bash
   npm test
   ```

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for suspected security vulnerabilities.

Instead, report vulnerabilities privately via **GitHub Security Advisories**:

- https://github.com/antigravity-plugins/antigravity-plugins/security/advisories/new
