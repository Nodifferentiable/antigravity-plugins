#!/usr/bin/env sh
set -eu

# antigravity-plugins one-command suite installer for macOS / Linux
# Local usage:
#   ./install.sh
#   ./install.sh --preset core-dev
#   ./install.sh --local
#   ./install.sh doctor
# Remote usage:
#   curl -fsSL https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.sh | sh
#   curl -fsSL https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.sh | sh -s -- --preset core-dev

PLUGIN_NAME="antigravity-plugins"
DEFAULT_REPO="https://github.com/antigravity-plugins/antigravity-plugins.git"
if [ -n "${HOME:-}" ]; then
  DEFAULT_TARGET="${HOME}/.gemini/config/plugins/${PLUGIN_NAME}"
else
  DEFAULT_TARGET=""
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js >= 20 is required. Install Node.js first: https://nodejs.org/" >&2
  exit 1
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "${NODE_MAJOR}" -lt 20 ]; then
  echo "Error: Node.js >= 20 is required (found $(node -v))." >&2
  exit 1
fi

HAS_SUBCMD=0
case "${1:-}" in
  install|self-install|update|uninstall|doctor|list|presets|help|-h|--help)
    HAS_SUBCMD=1
    ;;
esac

SCRIPT_DIR=""
case "$0" in
  */*|*.sh)
    if [ -f "$0" ]; then
      case "$0" in
        */*) script_parent=${0%/*} ;;
        *)   script_parent=. ;;
      esac
      SCRIPT_DIR="$(CDPATH= cd -P "${script_parent:-/}" 2>/dev/null && pwd -P)" || SCRIPT_DIR=""
    fi
    ;;
esac

if [ -n "$SCRIPT_DIR" ] &&
   [ -f "${SCRIPT_DIR}/plugin.json" ] &&
   [ -f "${SCRIPT_DIR}/scripts/suite.mjs" ] &&
   node -e 'const fs = require("node:fs"); try { if (JSON.parse(fs.readFileSync(process.argv[1], "utf8")).name !== "antigravity-plugins") process.exit(1); } catch { process.exit(1); }' "${SCRIPT_DIR}/plugin.json"; then
  if [ "${HAS_SUBCMD}" -eq 1 ]; then
    exec node "${SCRIPT_DIR}/scripts/suite.mjs" "$@"
  else
    exec node "${SCRIPT_DIR}/scripts/suite.mjs" install "$@"
  fi
fi

if [ "${HAS_SUBCMD}" -eq 1 ] && [ "${1:-}" != "install" ] && [ -n "${DEFAULT_TARGET}" ] && [ -f "${DEFAULT_TARGET}/scripts/suite.mjs" ]; then
  exec node "${DEFAULT_TARGET}/scripts/suite.mjs" "$@"
fi

REPO_URL="${AGY_SUITE_REPO:-${DEFAULT_REPO}}"
case "$REPO_URL" in
  -*)
    echo "Error: Invalid AGY_SUITE_REPO value: repository URL must not start with '-'." >&2
    exit 1
    ;;
esac

if ! command -v git >/dev/null 2>&1; then
  echo "Error: git is required for remote installation." >&2
  exit 1
fi

TMP_CLONE="$(mktemp -d "${TMPDIR:-/tmp}/antigravity-plugins-install.XXXXXX")"
cleanup() {
  rm -rf "${TMP_CLONE}"
}
trap cleanup EXIT INT TERM

echo "Cloning antigravity-plugins suite portal from ${REPO_URL}..."
git clone --depth 1 --branch main -- "${REPO_URL}" "${TMP_CLONE}"

if [ "${HAS_SUBCMD}" -eq 1 ]; then
  node "${TMP_CLONE}/scripts/suite.mjs" "$@"
else
  node "${TMP_CLONE}/scripts/suite.mjs" install "$@"
fi
