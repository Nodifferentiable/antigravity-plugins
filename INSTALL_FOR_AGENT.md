# Antigravity Plugins Suite — Agent Installation Guide

Follow these exact steps when installing the `antigravity-plugins` 1 + 4 suite (`memory-harness`, `context-monitor`, `agy-cua-desktop`, `agy-github`) on a user's machine.

## Strict Safety & Host Boundaries

1. **Never edit `~/.gemini/config/config.json`** manually, and **never call restricted state RPCs** (`JetboxWriteState`, `InstallCustomization`). Installing plugins into `~/.gemini/config/plugins/<plugin-name>/` enables automatic discovery cleanly.
2. **Never pollute the user's open code workspace**. Clone temporary installers into the OS temporary directory (`$env:TEMP` or `/tmp`) and remove temporary clones afterward.
3. **Zero plaintext secrets**: Never store tokens or credentials in `mcp_config.json` or repository files.

---

## Step 1: Preflight Runtime Check

```bash
node -v        # Require >= v20.0.0
git --version  # Required for remote cloning
```

*(Optional Python `>= 3.10` for `context-monitor`; if missing, `suite.mjs` skips `context-monitor` gracefully without failing the rest of the suite.)*

---

## Step 2: Run the Suite Installer

### Option A: Remote Install from GitHub

```bash
git clone --depth 1 --branch main https://github.com/antigravity-plugins/antigravity-plugins.git /tmp/agy-suite-portal
node /tmp/agy-suite-portal/scripts/suite.mjs install --preset all --yes
```

*(Use `--preset core-dev` to install `memory-harness`, `context-monitor`, and `agy-github` without desktop CUA, or `--plugins memory,github` to install a subset.)*

### Option B: Local Sibling Workspace Install

If the suite repositories are already cloned side by side under a workspace root:

```bash
node scripts/suite.mjs install --local --preset all --yes
```

---

## Step 3: Verify with `doctor`

```bash
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs doctor --json
```

Confirm:
- `ok: true` and `self.installed: true` (`antigravity-plugins` portal skill active)
- Installed plugins show `installed: true` and matching `installedVersion`

---

## Step 4: Post-Install Guidance for the User

Share concise next steps based on what was installed:
1. **`agy-github`**: Ask the user to run `login.ps1` (Windows) or `login.sh` (macOS/Linux) in their terminal once for browser OAuth, then verify with `github_doctor`.
2. **`agy-cua-desktop`**: If `cuaDriverFound` is `false`, install Cua Driver with `node ~/.gemini/config/plugins/agy-cua-desktop/scripts/install.mjs install-driver` and verify with `desktop_doctor`.
3. **`context-monitor`**: If skipped due to missing Python `>= 3.10`, remind the user to install Python 3.12+ (with `PATH` and `tcl/tk` enabled on Windows) and run `node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs install --plugins context-monitor --yes`.
4. **`memory-harness`**: Open the Memory Harness side pane via Aux Pane `+` -> **Memory Harness** or by calling `open_memory_harness`.
