# Changelog

All notable changes to **`antigravity-plugins`** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.1.0] - 2026-12-06

### Added
- **Zero-overhead portal meta-plugin (`plugin.json`, `skills/antigravity-suite/SKILL.md`)**: Ships strictly as a skill-only portal (`0` MCP servers, `0` hooks, `0` always-on rules) so enabling the hub adds zero baseline token or hook latency.
- **Suite catalog (`registry/suite-catalog.json`)**: Defines schema v1 for the `1 + 4` suite (`memory-harness`, `context-monitor`, `agy-cua-desktop`, `agy-github`) along with `all` and `core-dev` presets and case-insensitive aliases.
- **Zero-dependency suite CLI (`scripts/suite.mjs`)**: Supports `list`, `presets`, `install`, `self-install`, `update`, `uninstall`, `doctor`, interactive TTY checklist, `--local` sibling installation, strict GitHub URL allowlist remote cloning, graceful Python `>=3.10` skip handling, and Language Server hot-refresh.
- **Cross-platform one-liners (`install.ps1`, `install.sh`, `INSTALL_FOR_AGENT.md`)**: Pipe-safe PowerShell and POSIX shell installers forwarding preset/plugin/action flags to `scripts/suite.mjs`.
- **Deep bilingual documentation & SVG showcases (`README.md`, `README.zh-CN.md`, `docs/PLAYBOOKS*.md`, `docs/PLUGIN_STANDARD*.md`, `assets/*.svg`)**: 7 adaptive dark/light/bilingual SVGs, 4 cross-plugin playbooks, and 6 production plugin engineering pillars.
- **Automated CI & verification (`test/suite-cli.test.mjs`, `test/privacy-and-integrity.test.mjs`, `.github/workflows/ci.yml`, `.github/workflows/catalog-health.yml`)**: Offline temporary bare-Git CLI tests, privacy/integrity checks, multi-OS matrix CI, and weekly catalog parity workflow.
