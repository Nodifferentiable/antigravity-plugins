---
name: antigravity-suite
description: >-
  Install, diagnose, update, and orchestrate the Antigravity 1 + 4 pure original plugin
  suite (memory-harness, context-monitor, agy-cua-desktop, agy-github) via scripts/suite.mjs.
  Use when setting up Antigravity plugins, running suite doctor checks, choosing presets
  (all / core-dev), or coordinating multi-plugin workflows.
---

# Antigravity Plugins Suite Runbook (`/antigravity-suite`)

`antigravity-plugins` is a zero-overhead, skill-only portal meta-plugin (`0` MCP servers, `0` hooks, `0` always-on rules) that coordinates the **1 + 4 pure original Antigravity plugin suite**.

## 1. Suite Diagnostics (`doctor`)

Always start by checking the installed plugins and runtime prerequisites:

```bash
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs doctor --json
```

Review:
- `runtime.node.ok` (`>= 20.0.0`), `runtime.git.available`, `runtime.python` (`>= 3.10`, `hasTkinter`, excluding `WindowsApps` stubs);
- `self.installed` (`antigravity-plugins` portal skill);
- `plugins[]` (`memory-harness`, `context-monitor`, `agy-cua-desktop`, `agy-github`) installation & runtime readiness;
- `postInstallHints[]` for required one-time onboarding actions.

## 2. Presets & Selection

| Preset / Flag | Included Plugins | Best For |
| :--- | :--- | :--- |
| `--preset all` | `memory-harness`, `context-monitor`, `agy-cua-desktop`, `agy-github` | Full-stack local development, telemetry, desktop CUA & GitHub governance |
| `--preset core-dev` | `memory-harness`, `context-monitor`, `agy-github` | Pure coding & GitHub workflows without desktop GUI automation |
| `--plugins <csv>` | Case-insensitive IDs, repo names, or aliases (`memory`, `monitor`, `cua`, `github`, `gh`) | Targeted installation or updates |

## 3. Install, Update & Uninstall Commands

```bash
# Inspect catalog & presets
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs list --json
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs presets --json

# Install or update full suite (or core-dev)
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs install --preset all --yes
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs update --preset core-dev --yes

# Per-project deployment (.agents/plugins/)
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs install --project /path/to/repo --preset core-dev --yes

# Uninstall selected spokes (add --include-self to remove antigravity-plugins too)
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs uninstall --plugins cua --yes
```

*(Note: If Python `>= 3.10` is missing during `--preset all` or `--preset core-dev`, `context-monitor` is gracefully `skipped` with actionable install instructions while the Node.js plugins install normally.)*

## 4. Post-Install Reminders

- **`agy-github`**: Run `login.ps1` (Windows) or `login.sh` (macOS/Linux) once for OS-keyring OAuth, then run `github_doctor`.
- **`agy-cua-desktop`**: Install Cua Driver via `node ~/.gemini/config/plugins/agy-cua-desktop/scripts/install.mjs install-driver` if missing, then run `desktop_doctor`.
- **`context-monitor`**: Open Aux Pane `+` -> **Context Monitor** (on Windows the top-bar capsule starts automatically if `tkinter` is present).
- **`memory-harness`**: Open Aux Pane `+` -> **Memory Harness** to inspect trajectories, skills, rules, `KEY.md`, and todos.

## 5. Host Safety Boundaries

- **Never** manually edit `~/.gemini/config/config.json`.
- **Never** invoke restricted host state RPCs (`JetboxWriteState`, `InstallCustomization`).
- Install plugins cleanly into `~/.gemini/config/plugins/<id>/` (or `<project>/.agents/plugins/<id>/`) so Antigravity discovers and enables them automatically.

## 6. Cross-Plugin Playbooks & Engineering Standard

- Multi-plugin workflows: [docs/PLAYBOOKS.md](../../docs/PLAYBOOKS.md) / [docs/PLAYBOOKS.zh-CN.md](../../docs/PLAYBOOKS.zh-CN.md)
- Production plugin engineering standard: [docs/PLUGIN_STANDARD.md](../../docs/PLUGIN_STANDARD.md) / [docs/PLUGIN_STANDARD.zh-CN.md](../../docs/PLUGIN_STANDARD.zh-CN.md)
