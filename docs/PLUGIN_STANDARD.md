# Antigravity Production Plugin Engineering Standard (6 Pillars)

[简体中文](./PLUGIN_STANDARD.zh-CN.md) · [Back to README](../README.md) · [Cross-Plugin Playbooks](./PLAYBOOKS.md)

Every plugin in the **`antigravity-plugins` 1 + 4 suite** adheres to six production engineering invariants verified on Google Antigravity Desktop 2.0, IDE, and `agy` CLI across Windows, macOS, and Linux.

---

## Pillar 1 · Explicit `{"decision":"allow"}` in `PreToolUse` (Never Empty `{}`)

- In Antigravity's hook engine, returning an empty object `{}` or silently exiting on a `PreToolUse` error can break deterministic routing or bypass intent clarity under `Turbo` mode.
- **Invariant**: Every `PreToolUse` hook and inline fallback in `hooks.json` MUST emit explicit `{"decision":"allow"}` when allowing Tier 0–1 calls or recovering from missing paths, and reserve `force_ask` / `deny` strictly for deterministic high-risk or security boundaries.
- Verified in `agy-github` (`hooks.json` + `scripts/pre-tool-guard.mjs`) and `agy-cua-desktop` (`hooks.json` + `dist/pre-tool-guard.mjs`).

## Pillar 2 · Metacharacter-Free Multi-Path `hooks.json` Loaders

- Shell-specific constructs such as `$VAR`, `%VAR%`, pipes `|`, `&`, `<`, `>`, backticks, or raw Windows backslashes inside `hooks.json` commands break unpredictably across `cmd.exe`, PowerShell, and POSIX `/bin/sh`.
- **Invariant**: Use a single metacharacter-free `node -e` loader that probes candidate roots in order:
  1. `PLUGIN_ROOT`
  2. `AGY_PLUGIN_ROOT`
  3. `GEMINI_HOME/config/plugins/<id>`
  4. `~/.gemini/config/plugins/<id>`
  5. `.agents/plugins/<id>`
  6. `.` (current directory fallback)
- Verify presence of both `plugin.json` and the entrypoint (`dist/*.mjs` or `scripts/*.mjs`), load via `import(pathToFileURL(s).href)`, and guarantee `{"decision":"allow"}` fallback on `catch` or miss.
- Enforce zero metacharacters (`[$%!<>|&`\\]`) via automated tests.

## Pillar 3 · Compact Eager Footprint (`<= 7` Tools) & Visual Subagent Isolation

- **Schema ceiling**: Antigravity enforces tight schema size thresholds (`>4,096` chars on an eager tool definition can cause host-side truncation or silent dropping — observed directly with raw `cua-driver` `get_window_state` at `4,656` chars, compacted to `305` chars in `agy-cua-desktop`).
- **Eager cap**: Keep Eager tools at `<= 7` (`agy-cua-desktop`: `7` Eager + `45` Lazy; `agy-github`: `2` Eager + `46+` proxied Lazy; `antigravity-plugins` portal: `0` MCP tools).
- **Multimodal isolation**: Keep heavy screenshots out of the main coding context to prevent prompt-cache invalidation; isolate visual loops inside a dedicated subagent (`cua-operator` with `commandExecutionPolicy: off`) returning concise text summaries.

## Pillar 4 · Zero-Plaintext OAuth + Sandbox-Safe `fetch` Proxy Trust

- Never persist static PATs or secrets into `mcp_config.json`, `plugin.json`, or repository configs.
- Reuse OS-level credential stores (Windows Credential Manager / macOS Keychain / Linux keyring) via `gh auth token` cached strictly in memory (`60s` TTL), as implemented in `agy-github`.
- Inside Antigravity Windows sandboxes where local proxy CAs are passed via `NODE_EXTRA_CA_CERTS` / `SSL_CERT_FILE`, Go binaries (like `gh.exe`) fail with `x509` unknown-authority errors. Implement critical API bridges using Node.js `fetch` (which natively honors `NODE_EXTRA_CA_CERTS`) coupled with strict host allowlists, `redirect: "manual"` redirect-hop validation, and secret redaction.

## Pillar 5 · Zero Runtime Dependencies, Prebuilt `dist/` & LF-Only `.sh` Hygiene

- **Zero runtime `dependencies`** in `package.json`: Node spokes (`>= 20.0.0`) and Python spokes (`>= 3.10`) run exclusively on standard libraries (`node:*` / Python stdlib) — eliminating transitive `node_modules` supply-chain surface and `npm install` lag during one-command installs.
- Commit prebuilt single-file ESM bundles in `dist/` (for TS spokes like `agy-memory-harness` and `agy-cua-desktop`) so `git clone --depth 1` works immediately offline or in CI.
- Enforce `.gitattributes` (`*.sh text eol=lf`, `*.ps1 text eol=crlf`), pipe-safe `install.ps1` (`irm ... | iex`) and `install.sh` (`curl ... | sh`), and deterministic `doctor` CLI subcommands.

## Pillar 6 · Bilingual Docs, Dual-Theme SVG Showcases & Automated Privacy Gates

- Ship synchronized **`README.md`** and **`README.zh-CN.md`**, **`INSTALL_FOR_AGENT.md`**, and adaptive `<picture>` **`dark` / `light`** (and `-zh-`) SVG diagrams in `assets/`.
- Pair every repo with automated privacy and integrity tests (`node --test`) verifying:
  - Zero emails, zero secret tokens (`ghp_`, `gho_`, `github_pat_`, `sk-`, PEM headers), and zero personal machine paths;
  - Valid `plugin.json`, `mcp_config.json`, `hooks.json`, `SKILL.md` frontmatter, and SVGs;
  - Zero broken relative links in Markdown docs and strict LF line endings on all `*.sh` scripts;
  - Cross-OS GitHub Actions CI (`ubuntu-latest`, `windows-latest`, `macos-latest`) validating PowerShell AST parsing, POSIX `sh -n`, and runtime test suites.
