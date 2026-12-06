# Cross-Plugin Playbooks (`antigravity-plugins` 1 + 4 Suite)

[简体中文](./PLAYBOOKS.zh-CN.md) · [Back to README](../README.md) · [6 Engineering Pillars](./PLUGIN_STANDARD.md)

These four end-to-end workflows show how **`memory-harness`**, **`context-monitor`**, **`agy-cua-desktop`**, and **`agy-github`** amplify one another inside Google Antigravity without duplicating tools or bloating your baseline prompt budget.

---

## Playbook 1 · Full-Stack Feature Delivery with Zero Secret Leaks & Budget Awareness

**Active Plugins:** `memory-harness` + `context-monitor` + `agy-github`

1. **Zero-re-explanation session startup (`memory-harness`)**:
   - `SessionStart` injects project-isolated architecture notes from `KEY.md` alongside the latest `PROJECT_LOG.md` milestones and top `dtodo` items without leaving untracked scratch files in your Git repository.
2. **Real-time cost & cache discipline (`context-monitor`)**:
   - Watch the Windows top-bar capsule (or Aux Pane dashboard) to verify post-warmup cache hit rates stay high and see the exact `1:0.1:5` equivalent API cost per instruction.
   - When context usage approaches your configurable soft limit (default `200k` of the `1M` window), `context-monitor`'s zero-token inline badge surfaces a timely `/compact` reminder before model latency degrades.
3. **Frictionless branch -> PR -> guarded merge (`agy-github`)**:
   - Create `feat/<topic>` and push directly — Tier 0–1 `PreToolUse` outputs `{"decision":"allow"}` with zero confirmation popups, while `rules/AGENTS.md` reminds the agent to exclude `.env` and key files.
   - Triage failing GitHub Actions runs using `github_api` (`GET /repos/{owner}/{repo}/actions/runs`), which runs on Node `fetch` and trusts `NODE_EXTRA_CA_CERTS` inside Windows sandboxes.
   - Merging the PR (`merge_pull_request`) or pushing to `main` triggers Tier 2 `force_ask` confirmation even in `Turbo` mode.
4. **Automatic wrap-up (`memory-harness`)**:
   - At turn completion, `Stop` hooks record progress into `PROJECT_LOG.md` with zero extra model tokens.

---

## Playbook 2 · Desktop + Logged-In Browser Extraction to Repository PR

**Active Plugins:** `agy-cua-desktop` + `agy-github` + `memory-harness`

1. **Instant zero-screenshot desktop context (`agy-cua-desktop`)**:
   - Call `desktop_fast_context` (`<150 ms` on Windows via COM) to read highlighted File Explorer paths, active Excel/Word/PowerPoint documents, clipboard metadata, and visible windows flagged for `self`/`vault` safety.
2. **Isolated background execution (`cua-operator`)**:
   - Delegate multi-step GUI or authenticated intranet extraction to the `cua-operator` subagent (`Model: "flash"`, `commandExecutionPolicy: off`).
   - Drive tabs inside your already-logged-in Chrome/Edge (`browser_*`) or native Win32/WPF/Electron apps via `run_script` (`cua.getApp`, `app.query`) and `run_steps` (`1..64` batched actions) while keeping your physical mouse undisturbed (`120 ms` cursor-collision deferral).
3. **Safe publication to GitHub (`agy-github`)**:
   - Write cleaned structured outputs into the workspace, open a feature branch, and create a PR via `agy-github` — password vaults (`1Password`, `Bitwarden`, `KeePass`) remain hard-blocked by CUA guardrails, and any `gh` token leakage attempts are hard-denied by `agy-github`.
4. **Capture the repeatable workflow (`memory-harness`)**:
   - Use `skill_manage` (or the Skill Workbench UI) to save or promote the extraction SOP into `.agents/skills/` for team reuse.

---

## Playbook 3 · Long-Session Cost Optimization & Trajectory Post-Mortem

**Active Plugins:** `context-monitor` + `memory-harness`

1. **Spot telemetry anomalies (`context-monitor`)**:
   - Notice a drop in post-warmup cache hit rate or slower generation speed (`tok/s` measured cleanly via `PreInvocation` / `PostInvocation` / `Stop` Hook ms) in the Context Monitor Aux Pane trend view.
2. **Inspect the Initial Context Snapshot & 3-Lane Swimlane (`memory-harness`)**:
   - Open Memory Harness (which auto-follows the currently selected Antigravity conversation) and check Row 0 (**Initial Context Snapshot**): inspect loaded `AGENTS.md` + `.agents/rules/*.md` against the `20,000`-token rules budget meter.
   - Drill into the 3-lane `In / Model / Tool` swimlane (rendered directly from `transcript.jsonl` timestamps with zero `PreToolUse`/`PostToolUse` overhead) and translate English `Thinking` or system instructions on demand.
3. **Trim & compact cleanly (`memory-harness` + `context-monitor`)**:
   - Demote or disable noisy skills/rules right inside Memory Harness's visual toggle switches, then run `/compact` when `context-monitor` signals threshold proximity.

---

## Playbook 4 · Team Onboarding & Reproducible Per-Repo Governance

**Active Plugins:** `antigravity-plugins` + `memory-harness` + `agy-github` + `context-monitor` + `agy-cua-desktop`

1. **One-command per-repo or workstation bootstrap (`antigravity-plugins`)**:
   ```bash
   # Core coding + memory + telemetry + GitHub stack
   node scripts/suite.mjs install --preset core-dev --yes

   # Or deploy scoped directly inside a shared repository (.agents/plugins/)
   node scripts/suite.mjs install --project /path/to/team-repo --preset core-dev --yes
   ```
2. **Verify team environment parity (`suite.mjs doctor --json`)**:
   - Confirm Node `>=20`, Git, Python `>=3.10` (plus `tkinter` on Windows), `gh` CLI readiness, and `cua-driver` availability in one structured JSON report.
3. **Standardize project rules & branch policies (`memory-harness` + `agy-github`)**:
   - Export curated `KEY.md` conventions into `.agents/rules/` via Memory Harness so every team member inherits consistent guidance.
   - Configure custom protected branches across team repos via `agy-github`:
     ```bash
     node ~/.gemini/config/plugins/agy-github/scripts/install.mjs policy --protected-branches main,master,release --confirm-merge on
     ```
