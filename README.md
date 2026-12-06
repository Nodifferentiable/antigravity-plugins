<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/logo-light.svg" />
  <img src="assets/logo.svg" alt="antigravity-plugins logo" width="88" />
</picture>

# antigravity-plugins

**The Official 1 + 4 Suite Portal & Engineering Blueprint for Google Antigravity — Zero-Overhead Meta-Plugin, Cross-Platform Installer, and Full-Stack Memory, Telemetry, Desktop CUA & GitHub Guardrails**

[![Version](https://img.shields.io/github/v/tag/antigravity-plugins/antigravity-plugins?label=version&sort=semver&style=flat-square&color=38BDF8&labelColor=0F172A)](CHANGELOG.md)
[![CI](https://img.shields.io/github/actions/workflow/status/antigravity-plugins/antigravity-plugins/ci.yml?branch=main&label=CI&style=flat-square&logo=githubactions&logoColor=white&labelColor=0F172A)](https://github.com/antigravity-plugins/antigravity-plugins/actions/workflows/ci.yml)
[![GitHub Stars](https://img.shields.io/github/stars/antigravity-plugins/antigravity-plugins?style=flat-square&color=FACC15&labelColor=0F172A)](https://github.com/antigravity-plugins/antigravity-plugins/stargazers)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-22C55E?style=flat-square&logo=node.js&logoColor=white&labelColor=0F172A)](#quick-install)
[![Python >= 3.10](https://img.shields.io/badge/python-%3E%3D3.10%20(optional)-34D399?style=flat-square&logo=python&logoColor=white&labelColor=0F172A)](#quick-install)
[![Runtime Deps](https://img.shields.io/badge/runtime%20deps-0-38BDF8?style=flat-square&labelColor=0F172A)](#6-engineering-pillars)
[![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0F172A)](#quick-install)
[![Interactive Studio](https://img.shields.io/badge/studio-antigravity--plugins.github.io-0052FF?style=flat-square&labelColor=0F172A)](https://antigravity-plugins.github.io)
[![MIT License](https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&labelColor=0F172A)](LICENSE)

English · [简体中文](README.zh-CN.md) · [Interactive Studio](https://antigravity-plugins.github.io) · [1 + 4 Architecture](#1--4-suite-architecture) · [Included Skills](#5-included-slash-skills--4-runtime-plugins) · [Quick Install](#quick-install) · [Plugin Showcase](#suite-plugin-showcase) · [Presets](#preset-comparison) · [Playbooks](docs/PLAYBOOKS.md) · [Engineering Standard](docs/PLUGIN_STANDARD.md) · [FAQ](#faq)

</div>

<br />

**`antigravity-plugins`** is the flagship portal repository and zero-overhead skill-only meta-plugin (`0` MCP servers, `0` hooks, `0` always-on rules) uniting **4 pure original production plugins** for **Google Antigravity** (Desktop 2.0, IDE, and `agy` CLI): **[`agy-memory-harness`](https://github.com/antigravity-plugins/agy-memory-harness)**, **[`agy-context-monitor`](https://github.com/antigravity-plugins/agy-context-monitor)**, **[`agy-cua-desktop`](https://github.com/antigravity-plugins/agy-cua-desktop)**, and **[`agy-github`](https://github.com/antigravity-plugins/agy-github)**.

| Meta-Plugin Overhead | Suite Topology | Runtime Dependencies | `Turbo` Mode Safety |
| :---: | :---: | :---: | :---: |
| **0 Baseline Cost**<br><sub>`0` MCP · `0` Hooks · `0` Always-On Rules</sub> | **1 + 4 Matrix**<br><sub>1 Portal Hub + 4 Independent Plugins</sub> | **0 External Packages**<br><sub>Pure Node `>=20` ESM + Optional Python `>=3.10`</sub> | **Dual-Guard Ready**<br><sub>4-Tier GitHub Guard + Self/Vault CUA Guard</sub> |

---

## 1 + 4 Suite Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/architecture-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/architecture-light.svg" />
    <img alt="antigravity-plugins 1 + 4 full-stack architecture diagram" src="assets/architecture-light.svg" width="100%" />
  </picture>
</p>

Each spoke repository stays completely standalone (installable on its own or via this hub), zero-bloat, and aligned to Antigravity's native plugin discovery path (`~/.gemini/config/plugins/` or `<project>/.agents/plugins/`).

## 5 Included `/slash` Skills + 4 Runtime Plugins

Install once to unlock **five zero-idle-cost Agent Skills** (loaded on demand when invoked) alongside **four sandboxed MCP & hook plugins**:

| Slash Skill | Trigger Scenario | Paired Runtime Plugin |
| :--- | :--- | :--- |
| **`/antigravity-suite`** | Audit, install, update, or troubleshoot suite plugins in chat | [`antigravity-plugins`](https://github.com/antigravity-plugins/antigravity-plugins) *(0 MCP / 0 Hooks)* |
| **`/memory-harness`** | Manage 5-track memory, native rules, live trace, and todos | [`agy-memory-harness`](https://github.com/antigravity-plugins/agy-memory-harness) (`memory-harness_harness`) |
| **`/context-monitor`** | Inspect exact context fill, 3-way cache hit rates, credits & `tok/s` | [`agy-context-monitor`](https://github.com/antigravity-plugins/agy-context-monitor) (`context-monitor_monitor`) |
| **`/cua-desktop`** | Run background-first Windows/macOS/Linux GUI & browser automation | [`agy-cua-desktop`](https://github.com/antigravity-plugins/agy-cua-desktop) (`agy-cua-desktop_cua`) |
| **`/github`** | Manage repos, PRs, Issues, Releases & Actions safely in `Turbo` | [`agy-github`](https://github.com/antigravity-plugins/agy-github) (`agy-github_github`) |

---

## Quick Install

**Prerequisites:** **Node.js >= 20** and **Git** *(Python >= 3.10 is optional — if missing, `context-monitor` is gracefully skipped with actionable instructions while all Node.js plugins install normally)*.

### Windows (PowerShell)

```powershell
# Install the full 1 + 4 suite (non-interactive or TTY checklist)
irm https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.ps1 | iex

# Install the core developer preset (memory-harness + context-monitor + agy-github)
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.ps1))) --preset core-dev --yes
```

### macOS / Linux

```bash
# Install the full 1 + 4 suite
curl -fsSL https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.sh | sh

# Install only the core developer preset
curl -fsSL https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.sh | sh -s -- --preset core-dev --yes
```

<details>
<summary>Alternative install options (<code>agy</code> CLI, local sibling clone, per-project, interactive TTY, or ask Antigravity)</summary>

#### Interactive TTY Checklist (pick plugins with `↑`/`↓`, `Space`, `a`, `Enter`)
```bash
git clone --depth 1 https://github.com/antigravity-plugins/antigravity-plugins.git
cd antigravity-plugins
node scripts/suite.mjs install
```

#### Local Sibling Workspace Install (`--local`)
```bash
node scripts/suite.mjs install --local --preset all --yes
```

#### Per-Project Scoped Install (`.agents/plugins/`)
```bash
node scripts/suite.mjs install --project /path/to/your-repo --preset core-dev --yes
```

#### Native Antigravity CLI (`agy`)
```bash
agy plugin install /path/to/antigravity-plugins
agy plugin enable antigravity-plugins
```

#### Let Antigravity Install It Directly
See [INSTALL_FOR_AGENT.md](INSTALL_FOR_AGENT.md) or prompt:
```text
Follow https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/INSTALL_FOR_AGENT.md to install the antigravity-plugins suite and verify with `doctor --json`.
```

</details>

### Verify & Post-Install Health (`doctor`)

```bash
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs doctor
```

- **`agy-github`**: Run `login.ps1` (Windows) or `login.sh` (macOS/Linux) once for OS-keyring browser OAuth, then check `github_doctor`.
- **`agy-cua-desktop`**: Run `node ~/.gemini/config/plugins/agy-cua-desktop/scripts/install.mjs install-driver` if Cua Driver isn't installed yet, then check `desktop_doctor`.

---

## Suite Plugin Showcase

### 1. [`memory-harness`](https://github.com/antigravity-plugins/agy-memory-harness) (`v0.4.0` · Cognitive & Memory Layer)
> **Antigravity-native visual companion** that pairs seamlessly with built-in Overview, `/swarm`, and `/learn` without duplicating them.
- **Live Session & Workspace Following**: Automatically follows whichever running or historical Antigravity conversation you select, syncing Trajectory, `.agents/skills`, `.agents/rules`, `KEY.md`, `PROJECT_LOG.md`, and Todos together.
- **Project ⇄ Global Skill & Rule Workbench**: Manage `<project>/.agents/skills/` side-by-side with global skills — visual creation wizard, inline multi-file editing (`SKILL.md`, `scripts/`, `references/`), 1-click **Promote / Demote**, **Fork** read-only skills, and on-demand Chinese translation.
- **3-Lane Trajectory Inspector & Initial Context Snapshot**: Inspect Row 0 effective `AGENTS.md` + `.agents/rules/*.md` against the `20,000`-token budget meter and trace `In / Model / Tool` latencies from native `transcript.jsonl` timestamps with **zero `PreToolUse` overhead**.
- **Zero-Git-Pollution 5-Track Memory**: `Stop` hook auto-journals milestones at `0` model tokens while keeping project-isolated `KEY.md` notes out of `git status`, with 1-click export to native rules.

### 2. [`context-monitor`](https://github.com/antigravity-plugins/agy-context-monitor) (`v1.0.0` · Telemetry & Cost Layer)
> **Zero-intrusion token, cache, and speed observability** — never patches Antigravity's core files.
- **Exact Context Window & `/compact` Meter**: Reads `input_tokens + cache_read_tokens + output_tokens` directly from `transcript.jsonl` against a configurable soft threshold (default `200k` of `1M`).
- **Three-Stage Cache Hit Rates**: Tracks **latest step**, **session overall**, and **post-warmup** (excluding cold-start step 1) cache hit rates plus cumulative saved tokens.
- **`1 : 0.1 : 5` Equivalent API Quota & Hook-ms `tok/s`**: Converts new input (`×1`), cache read (`×0.1`), and output (`×5`) per-turn and daily, paired with millisecond-accurate `PreInvocation` / `PostInvocation` / `Stop` generation throughput (`tok/s`).
- **Windows Top-Bar Capsule + Aux Pane + Zero-Token Inline Badge**: Floating pill docked cleanly next to the `Window` menu (6 theme presets, drag-to-position, style palette) alongside an interactive Aux Pane dashboard and zero-context-cost reply status bar.

### 3. [`agy-cua-desktop`](https://github.com/antigravity-plugins/agy-cua-desktop) (`v0.2.0` · Desktop & Logged-In Browser Layer)
> **Script-first, background-first Computer Use** on Windows, macOS, and Linux via official Cua Driver.
- **`<150 ms` Zero-Screenshot COM Introspection**: `desktop_fast_context` enumerates windows (`self`/`vault` flags) plus open File Explorer paths, highlighted selections, active Excel/Word/PowerPoint docs, and clipboard metadata in `<150 ms`.
- **Compact 2-Tier MCP Curation (`7 Eager + 45 Lazy`)**: Compacts `get_window_state` from `4,656` down to `305` characters (eliminating `>4,096`-char drops) while batching `1..64` UIA actions in `run_steps` or `run_script`.
- **Headless Background + Logged-In Chrome/Edge (`browser_*`)**: Operates behind your cursor with `120 ms` collision deferral so you keep typing uninterrupted, while reusing your already-authenticated Chrome/Edge sessions.
- **`cua-operator` Multimodal Isolation & Guardrails**: Visual loops run inside `cua-operator` (`commandExecutionPolicy: off`); hard-blocks `1Password`, `Bitwarden`, `KeePass`, UAC, and self-targeting; forces `force_ask` on `kill_app` and financial/destructive UI actions.

### 4. [`agy-github`](https://github.com/antigravity-plugins/agy-github) (`v0.1.0` · GitHub Control & Safety Layer)
> **Zero-plaintext OAuth bridge & 4-tier `Turbo` guardrails** for safe autonomous GitHub operations.
- **OS-Keyring `gh` OAuth + Hot-Loading**: Zero static PATs in `mcp_config.json`; reads `gh auth token` strictly in memory (`60s` TTL) and hot-loads **46+ official GitHub remote MCP tools** (`api.githubcopilot.com/mcp/`) via `notifications/tools/list_changed`.
- **Windows-Sandbox-Safe `github_api`**: Uses Node `fetch` (natively honoring `NODE_EXTRA_CA_CERTS`) for full REST v3 (auto `Link` pagination) and GraphQL v4 calls, bypassing Go `gh.exe` `x509` proxy certificate failures.
- **4-Tier `PreToolUse` Guardrails**: Tier 0–1 reads & `feat/*` pushes return explicit `{"decision":"allow"}`; Tier 2 forces native `force_ask` (ignoring `Turbo`) on repo delete/visibility/`main` writes/PR merge/Secrets/non-draft Releases; Tier 3 hard-`deny`s token printing or `hosts.yml` reads — including recursive `$(...)`, `cmd /c`, `sh -c`, and Base64 `-EncodedCommand` unwrapping.

---

## Preset Comparison

| Selection / Command | Included Plugins | Recommended Use Case |
| :--- | :--- | :--- |
| **`--preset all`** *(default)* | `memory-harness`, `context-monitor`, `agy-cua-desktop`, `agy-github` | Complete workstation setup (memory, telemetry, desktop CUA, GitHub) |
| **`--preset core-dev`** | `memory-harness`, `context-monitor`, `agy-github` | Pure coding, telemetry, and GitHub workflows without desktop GUI automation |
| **`--plugins <csv>`** | Any subset resolved case-insensitively by `id`, `repoName`, or alias | Custom selective install/update/uninstall |
| **`self-install`** | `antigravity-plugins` only (`0` MCP / `0` hooks / `0` rules) | Mount `/antigravity-suite` runbook & `suite.mjs` CLI alone |

<details>
<summary>Supported CLI Aliases (<code>--plugins</code> case-insensitive resolution)</summary>

| Plugin ID | Repository Name | Aliases | Runtime |
| :--- | :--- | :--- | :--- |
| `memory-harness` | `agy-memory-harness` | `memory`, `harness`, `agy-memory-harness` | Node `>= 20.0.0` |
| `context-monitor` | `agy-context-monitor` | `monitor`, `context`, `agy-context-monitor` | Python `>= 3.10.0` |
| `agy-cua-desktop` | `agy-cua-desktop` | `cua`, `desktop`, `cua-desktop` | Node `>= 20.0.0` |
| `agy-github` | `agy-github` | `github`, `gh` | Node `>= 20.0.0` |

</details>

---

## Cross-Plugin Playbooks

Read the full step-by-step workflows in **[docs/PLAYBOOKS.md](docs/PLAYBOOKS.md)** ([简体中文](docs/PLAYBOOKS.zh-CN.md)):

1. **Full-Stack Feature Delivery**: `memory-harness` recalls `KEY.md` & `PROJECT_LOG.md`, `context-monitor` guards cache hit rates & `/compact` limits, and `agy-github` ships `feat/*` -> CI triage -> guarded merge.
2. **Desktop & Logged-In Browser -> Repo PR**: `agy-cua-desktop` extracts data in the background via `desktop_fast_context` & `cua-operator`, `agy-github` commits cleanly, and `memory-harness` promotes the workflow to `.agents/skills/`.
3. **Long-Session Cost & Trajectory Optimization**: Spot cache/speed drops in `context-monitor`, diagnose Row 0 rules budget & 3-lane swimlanes in `memory-harness`, and trim overhead cleanly.
4. **Team Onboarding & Reproducible Repo Governance**: Bootstrap `.agents/plugins/` via `suite.mjs install --project`, align `.agents/rules/`, and enforce protected branches with `agy-github policy`.

---

## 6 Engineering Pillars

Read the complete specification in **[docs/PLUGIN_STANDARD.md](docs/PLUGIN_STANDARD.md)** ([简体中文](docs/PLUGIN_STANDARD.zh-CN.md)):

1. **Explicit `{"decision":"allow"}`** in `PreToolUse` hooks (never empty `{}`).
2. **Metacharacter-Free Multi-Path `hooks.json` Loaders** probing `PLUGIN_ROOT`, `GEMINI_HOME`, `~/.gemini/config/plugins/`, `.agents/plugins/`, and `.`.
3. **Compact Eager Budget (`<= 7` Tools)** and visual subagent isolation (`cua-operator`).
4. **Zero-Plaintext OAuth + Sandbox-Safe `fetch`** honoring `NODE_EXTRA_CA_CERTS` with SSRF allowlists.
5. **Zero Runtime Dependencies**, prebuilt single-file `dist/` bundles, and strict LF `.sh` hygiene.
6. **Bilingual Docs, Dual-Theme SVG Showcases & Privacy Gates** verified across Linux, macOS, and Windows CI.

---

## Acknowledgments & Authors

Built and maintained by **[Nodifferentiable](https://github.com/Nodifferentiable)** and **[huxin-li](https://github.com/huxin-li)**.

---

## FAQ

<details>
<summary><strong>1. What happens if Python >= 3.10 is missing during installation?</strong></summary>

`scripts/suite.mjs` detects real Python `>= 3.10` interpreters while automatically ignoring Windows Store `WindowsApps` stub shims. During `--preset all` or `--preset core-dev`, if Python `>= 3.10` is missing, `context-monitor` is recorded as `skipped` with actionable install instructions while all Node.js plugins install and finish cleanly.

</details>

<details>
<summary><strong>2. Does installing <code>antigravity-plugins</code> slow down Antigravity or add extra MCP tools?</strong></summary>

No. `antigravity-plugins` itself is a **skill-only meta-plugin** containing zero `mcp_config.json`, zero `hooks.json`, and zero `rules/` — it only exposes the on-demand `/antigravity-suite` skill (`skills/antigravity-suite/SKILL.md`).

</details>

<details>
<summary><strong>3. Does the installer edit <code>~/.gemini/config/config.json</code>?</strong></summary>

Never. All plugins install cleanly into `~/.gemini/config/plugins/<plugin-id>/` (or `<project>/.agents/plugins/<plugin-id>/`) where Google Antigravity discovers and enables them automatically, with optional best-effort Language Server hot-refresh (`GetAllPlugins` / `RefreshMcpServers`).

</details>

<details>
<summary><strong>4. Can I still install individual plugins directly from their own repositories?</strong></summary>

Yes! Every spoke (`agy-memory-harness`, `agy-context-monitor`, `agy-cua-desktop`, `agy-github`) is an independent repository with its own installer, tests, and documentation. `antigravity-plugins` simply provides one unified catalog, presets, diagnostics, and cross-plugin orchestration.

</details>

---

## Star Support & Governance

If the **`antigravity-plugins`** 1 + 4 suite streamlines your daily Google Antigravity workflow, please consider giving the repository a ⭐ **Star** on [GitHub](https://github.com/antigravity-plugins/antigravity-plugins) so more Antigravity developers can discover it!

<a href="https://www.star-history.com/#antigravity-plugins/antigravity-plugins&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=antigravity-plugins/antigravity-plugins&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=antigravity-plugins/antigravity-plugins&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=antigravity-plugins/antigravity-plugins&type=Date" />
  </picture>
</a>

- [Contributing Guide](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)
- [MIT License](LICENSE)
