#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const DEFAULT_REGISTRY_PATH = path.join(REPO_ROOT, "registry", "suite-catalog.json");
const STRICT_GITHUB_REPO_RE = /^https:\/\/github\.com\/(?:antigravity-plugins|Nodifferentiable)\/[A-Za-z0-9._-]+\.git$/;
const COMMANDS = new Set([
  "list",
  "presets",
  "install",
  "self-install",
  "update",
  "uninstall",
  "doctor",
  "help",
  "-h",
  "--help",
]);
const SELF_COPY_ITEMS = [
  "plugin.json",
  "package.json",
  "README.md",
  "README.zh-CN.md",
  "LICENSE",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "CODE_OF_CONDUCT.md",
  "INSTALL_FOR_AGENT.md",
  "install.ps1",
  "install.sh",
  "registry",
  "scripts",
  "skills",
  "docs",
  "assets",
];
const SKIP_COPY_RE = /^(?:\.DS_Store|Thumbs\.db|\.env.*|.*\.local\..*|.*\.bak|.*\.log|__pycache__|.*\.pyc)$/i;

export function getHomeDir() {
  if (process.platform === "win32") {
    const driveHome =
      process.env.HOMEDRIVE && process.env.HOMEPATH
        ? `${process.env.HOMEDRIVE}${process.env.HOMEPATH}`
        : "";
    return process.env.USERPROFILE || driveHome || process.env.HOME || os.homedir();
  }
  return process.env.HOME || process.env.USERPROFILE || os.homedir();
}

export function getConfigBaseDir() {
  const geminiHome = process.env.GEMINI_HOME?.trim();
  return geminiHome
    ? path.join(path.resolve(geminiHome), "config")
    : path.join(getHomeDir(), ".gemini", "config");
}

export function resolvePluginsRoot(options = {}) {
  if (options.targetDir) {
    return path.resolve(options.targetDir);
  }
  if (options.projectDir) {
    return path.join(path.resolve(options.projectDir), ".agents", "plugins");
  }
  return path.join(getConfigBaseDir(), "plugins");
}

export function loadCatalog(registryPath = DEFAULT_REGISTRY_PATH) {
  const resolved = path.resolve(registryPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Suite catalog not found: ${resolved}`);
  }
  const raw = fs.readFileSync(resolved, "utf8");
  const catalog = JSON.parse(raw);
  if (!catalog || catalog.schemaVersion !== 1 || !Array.isArray(catalog.plugins)) {
    throw new Error(`Invalid suite catalog schema in ${resolved}`);
  }
  if (!catalog.presets || typeof catalog.presets !== "object") {
    throw new Error(`Missing presets in suite catalog ${resolved}`);
  }
  return { catalog, registryPath: resolved };
}

export function validateRepoUrl(repoUrl, allowLocalGit = false) {
  const value = String(repoUrl || "").trim();
  if (!value || value.startsWith("-")) {
    throw new Error(`Invalid repository URL '${value}': must be non-empty and must not start with '-'.`);
  }
  if (STRICT_GITHUB_REPO_RE.test(value)) {
    return value;
  }
  if (allowLocalGit) {
    if (value.startsWith("file://")) {
      return value;
    }
    if (fs.existsSync(value)) {
      return path.resolve(value);
    }
    throw new Error(
      `Blocked repository URL '${value}': --allow-local-git permits only file:// URLs, existing local Git paths, or https://github.com/antigravity-plugins/<repo>.git.`
    );
  }
  throw new Error(
    `Blocked untrusted repository URL '${value}'. Only https://github.com/antigravity-plugins/<repo>.git is allowed by default.`
  );
}

export function resolvePluginToken(catalog, token) {
  const norm = String(token || "").trim().toLowerCase();
  if (!norm) return null;
  if (norm === "self" || norm === "antigravity-plugins") {
    return { isSelf: true };
  }
  for (const plugin of catalog.plugins) {
    if (plugin.id.toLowerCase() === norm || plugin.repoName.toLowerCase() === norm) {
      return { isSelf: false, plugin };
    }
    const aliases = Array.isArray(plugin.aliases) ? plugin.aliases : [];
    if (aliases.some((a) => String(a).toLowerCase() === norm)) {
      return { isSelf: false, plugin };
    }
  }
  return null;
}

export function resolvePreset(catalog, presetName) {
  const norm = String(presetName || "").trim().toLowerCase();
  for (const [key, ids] of Object.entries(catalog.presets)) {
    if (key.toLowerCase() === norm) {
      const plugins = [];
      for (const id of ids) {
        const match = catalog.plugins.find((p) => p.id === id);
        if (!match) {
          throw new Error(`Preset '${key}' references unknown plugin '${id}'.`);
        }
        plugins.push(match);
      }
      return { preset: key, plugins };
    }
  }
  const available = Object.keys(catalog.presets).join(", ");
  throw new Error(`Unknown preset '${presetName}'. Available presets: ${available}`);
}

export function resolvePluginList(catalog, csv) {
  const tokens = String(csv || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    throw new Error("--plugins requires at least one plugin name or alias.");
  }
  const seenIds = new Set();
  const selected = [];
  let includeSelf = false;
  for (const token of tokens) {
    const resolved = resolvePluginToken(catalog, token);
    if (!resolved) {
      const valid = catalog.plugins
        .map((p) => `${p.id} (${(p.aliases || []).join("/")})`)
        .join(", ");
      throw new Error(`Unknown plugin or alias '${token}'. Valid plugins: ${valid}, self`);
    }
    if (resolved.isSelf) {
      includeSelf = true;
      continue;
    }
    if (!seenIds.has(resolved.plugin.id)) {
      seenIds.add(resolved.plugin.id);
      selected.push(resolved.plugin);
    }
  }
  return { plugins: selected, includeSelf };
}

function isWindowsStoreStub(filePath) {
  return /[\\/]WindowsApps[\\/]/i.test(String(filePath || ""));
}

function parseVersionTuple(text) {
  const m = String(text || "").match(/(\d+)\.(\d+)(?:\.(\d+))?/);
  if (!m) return null;
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3] || 0),
    raw: `${m[1]}.${m[2]}.${m[3] || 0}`,
  };
}

function compareSemverMin(currentStr, minStr) {
  const cur = parseVersionTuple(currentStr);
  const min = parseVersionTuple(minStr);
  if (!cur || !min) return false;
  if (cur.major !== min.major) return cur.major > min.major;
  if (cur.minor !== min.minor) return cur.minor > min.minor;
  return cur.patch >= min.patch;
}

function collectPythonCandidates() {
  const candidates = [];
  const envPy = process.env.AGY_SUITE_PYTHON?.trim();
  if (envPy && envPy.toLowerCase() !== "none") {
    candidates.push(envPy);
  }

  const rawPath = process.env.PATH || process.env.Path || "";
  const binNames = process.platform === "win32" ? ["python3.exe", "python.exe"] : ["python3", "python"];
  for (const dir of rawPath.split(path.delimiter)) {
    const trimmed = dir.trim();
    if (!trimmed || isWindowsStoreStub(trimmed)) continue;
    for (const name of binNames) {
      candidates.push(path.join(trimmed, name));
    }
  }

  if (process.platform === "win32") {
    try {
      const pyLauncher = execFileSync("py", ["-3", "-c", "import sys; print(sys.executable)"], {
        encoding: "utf8",
        timeout: 3000,
        windowsHide: true,
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      if (pyLauncher && !isWindowsStoreStub(pyLauncher)) {
        candidates.push(pyLauncher);
      }
    } catch {
      // ignore missing py launcher
    }

    const home = getHomeDir();
    const localAppData = process.env.LOCALAPPDATA?.trim() || path.join(home, "AppData", "Local");
    const progFiles = process.env.ProgramFiles?.trim() || "C:\\Program Files";
    const sysDrive = process.env.SystemDrive?.trim() || "C:";
    const parentDirs = [
      path.join(localAppData, "Programs", "Python"),
      progFiles,
      `${sysDrive}\\`,
    ];
    for (const parent of parentDirs) {
      try {
        if (!fs.existsSync(parent)) continue;
        for (const ent of fs.readdirSync(parent, { withFileTypes: true })) {
          if (ent.isDirectory() && /^Python3\d+$/i.test(ent.name)) {
            candidates.push(path.join(parent, ent.name, "python.exe"));
          }
        }
      } catch {
        // ignore unreadable directories
      }
    }
    candidates.push(
      path.join(home, "miniconda3", "python.exe"),
      path.join(home, "anaconda3", "python.exe")
    );
  } else {
    candidates.push("/opt/homebrew/bin/python3", "/usr/local/bin/python3", "/usr/bin/python3");
  }

  const unique = [];
  const seen = new Set();
  for (const raw of candidates) {
    if (!raw || isWindowsStoreStub(raw)) continue;
    const norm = path.normalize(raw);
    const key = process.platform === "win32" ? norm.toLowerCase() : norm;
    if (seen.has(key)) continue;
    seen.add(key);
    try {
      if (fs.statSync(norm).isFile()) {
        unique.push(norm);
      }
    } catch {
      // ignore nonexistent candidates
    }
  }
  return unique;
}

export function detectPython(options = {}) {
  const envPy = process.env.AGY_SUITE_PYTHON?.trim();
  if (options.simulateNoPython || (envPy && envPy.toLowerCase() === "none")) {
    return {
      found: false,
      simulated: true,
      executable: null,
      version: null,
      meetsMinVersion: false,
      hasTkinter: false,
      reason: "Python >= 3.10 disabled via simulation flag/environment",
    };
  }

  const probeCode = [
    "import json, sys",
    "tk = True",
    "try:",
    "  import tkinter",
    "except Exception:",
    "  tk = False",
    "print(json.dumps({'major':sys.version_info[0],'minor':sys.version_info[1],'micro':sys.version_info[2],'exe':sys.executable,'tk':tk}))",
  ].join("\n");

  const validMatches = [];
  for (const exe of collectPythonCandidates()) {
    try {
      const out = execFileSync(exe, ["-c", probeCode], {
        encoding: "utf8",
        timeout: 4000,
        windowsHide: true,
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      const parsed = JSON.parse(out);
      const resolvedExe = String(parsed.exe || exe);
      if (isWindowsStoreStub(resolvedExe)) continue;
      const version = `${parsed.major}.${parsed.minor}.${parsed.micro}`;
      const ok = parsed.major > 3 || (parsed.major === 3 && parsed.minor >= 10);
      if (ok) {
        validMatches.push({
          found: true,
          simulated: false,
          executable: resolvedExe,
          version,
          meetsMinVersion: true,
          hasTkinter: Boolean(parsed.tk),
        });
      }
    } catch {
      // try next candidate
    }
  }

  if (validMatches.length === 0) {
    return {
      found: false,
      simulated: false,
      executable: null,
      version: null,
      meetsMinVersion: false,
      hasTkinter: false,
      reason: "No real Python >= 3.10 interpreter found on PATH or standard locations",
    };
  }

  return validMatches.find((m) => m.hasTkinter) || validMatches[0];
}

function detectToolVersion(cmd, args) {
  try {
    const res = spawnSync(cmd, args, {
      encoding: "utf8",
      timeout: 3000,
      windowsHide: true,
    });
    if (res.status !== 0) {
      return { available: false, version: null };
    }
    const line = String(res.stdout || res.stderr || "").trim().split(/\r?\n/)[0] || "";
    return { available: true, version: line };
  } catch {
    return { available: false, version: null };
  }
}

function findGhBinary() {
  const envPath = process.env.GH_PATH?.trim();
  if (envPath) {
    try {
      if (fs.statSync(envPath).isFile()) return envPath;
    } catch {
      return null;
    }
  }
  const pathEnv = process.env.PATH || process.env.Path || "";
  const names = process.platform === "win32" ? ["gh.exe", "gh.cmd", "gh"] : ["gh"];
  for (const dir of pathEnv.split(path.delimiter)) {
    const trimmed = dir.trim();
    if (!trimmed) continue;
    for (const name of names) {
      const full = path.join(trimmed, name);
      try {
        if (fs.statSync(full).isFile()) return full;
      } catch {
        // ignore missing
      }
    }
  }
  if (process.platform === "win32") {
    const localApp = process.env.LOCALAPPDATA?.trim() || path.join(getHomeDir(), "AppData", "Local");
    const pf = process.env.ProgramFiles?.trim() || "C:\\Program Files";
    const pf86 = process.env["ProgramFiles(x86)"]?.trim() || "C:\\Program Files (x86)";
    for (const cand of [
      path.join(pf, "GitHub CLI", "gh.exe"),
      path.join(pf, "GitHub CLI", "bin", "gh.exe"),
      path.join(pf86, "GitHub CLI", "gh.exe"),
      path.join(localApp, "Programs", "GitHub CLI", "bin", "gh.exe"),
      path.join(localApp, "Programs", "GitHub CLI", "gh.exe"),
    ]) {
      try {
        if (fs.statSync(cand).isFile()) return cand;
      } catch {
        // ignore missing
      }
    }
  }
  return "gh";
}

function findCuaDriverBin() {
  const exeName = process.platform === "win32" ? "cua-driver.exe" : "cua-driver";
  const home = getHomeDir();
  const candidates = [];
  const envBin = process.env.AGY_CUA_DRIVER_BIN?.trim();
  if (envBin) candidates.push(envBin);

  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA?.trim() || path.join(home, "AppData", "Local");
    candidates.push(
      path.join(localAppData, "Programs", "Cua", "cua-driver", "bin", "cua-driver.exe"),
      path.join(home, ".cua-driver", "packages", "current", "cua-driver.exe"),
      path.join(home, ".local", "bin", "cua-driver.exe")
    );
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/CuaDriver.app/Contents/MacOS/cua-driver",
      path.join(home, ".local", "bin", "cua-driver"),
      "/opt/homebrew/bin/cua-driver",
      "/usr/local/bin/cua-driver"
    );
  } else {
    candidates.push(path.join(home, ".local", "bin", "cua-driver"), "/usr/local/bin/cua-driver", "/usr/bin/cua-driver");
  }

  const rawPath = process.env.PATH || process.env.Path || "";
  for (const dir of rawPath.split(path.delimiter)) {
    const trimmed = dir.trim();
    if (trimmed) candidates.push(path.join(trimmed, exeName));
  }

  for (const c of candidates) {
    try {
      if (fs.statSync(c).isFile()) return path.normalize(c);
    } catch {
      // ignore missing
    }
  }
  return null;
}

function copyRecursive(src, dst) {
  const base = path.basename(src);
  if (SKIP_COPY_RE.test(base)) return;
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const ent of fs.readdirSync(src)) {
      if (SKIP_COPY_RE.test(ent)) continue;
      copyRecursive(path.join(src, ent), path.join(dst, ent));
    }
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

function resolveDefaultLocalRoot() {
  const parent = path.resolve(REPO_ROOT, "..");
  if (
    fs.existsSync(path.join(parent, "agy-github", "plugin.json")) ||
    fs.existsSync(path.join(parent, "agy-memory-harness", "plugin.json"))
  ) {
    return parent;
  }
  return process.cwd();
}

function locateLocalPluginDir(plugin, localRoot) {
  const root = path.resolve(localRoot);
  const candidates = [path.join(root, plugin.repoName), path.join(root, plugin.id)];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "plugin.json"))) {
      return dir;
    }
  }
  throw new Error(
    `Local source directory for '${plugin.id}' not found under '${root}' (checked '${plugin.repoName}' and '${plugin.id}').`
  );
}

function clonePluginRepo(plugin, allowLocalGit) {
  const validatedUrl = validateRepoUrl(plugin.repo, allowLocalGit);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `agy-suite-${plugin.id}-`));
  const res = spawnSync("git", ["clone", "--depth", "1", "--branch", "main", "--", validatedUrl, tmpDir], {
    encoding: "utf8",
    timeout: 120000,
    windowsHide: true,
  });
  if (res.status !== 0) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    const detail = (res.stderr || res.stdout || "").trim();
    throw new Error(`git clone failed for '${plugin.id}' (${validatedUrl}): ${detail || `exit ${res.status}`}`);
  }
  return tmpDir;
}

function runNodeInstaller(plugin, srcDir, action, pluginTargetDir, options) {
  const installerPath = path.join(srcDir, "scripts", "install.mjs");
  if (!fs.existsSync(installerPath)) {
    throw new Error(`Missing node installer '${installerPath}' for '${plugin.id}'.`);
  }
  const installerSource = fs.readFileSync(installerPath, "utf8");
  const supportsTargetDir = /--target-dir\b/.test(installerSource);
  const supportsTarget = !supportsTargetDir && /--target\b/.test(installerSource);
  const supportsProject = /--project\b/.test(installerSource);
  const supportsNoLs = /--no-ls\b/.test(installerSource);

  if (supportsTargetDir || supportsTarget || (!options.isCustomTarget && action !== "uninstall")) {
    const args = [installerPath, action];
    if (options.isCustomTarget) {
      if (supportsTargetDir) {
        args.push("--target-dir", pluginTargetDir);
      } else if (supportsTarget) {
        args.push("--target", pluginTargetDir);
      }
      if (options.projectDir && supportsProject) {
        args.push("--project", path.resolve(options.projectDir));
      }
    }
    if (supportsNoLs) {
      args.push("--no-ls");
    }
    const res = spawnSync(process.execPath, args, {
      encoding: "utf8",
      timeout: 60000,
      windowsHide: true,
      env: {
        ...process.env,
        ...(options.isCustomTarget ? { ANTIGRAVITY_LS_ADDRESS: "" } : {}),
      },
    });
    if (res.status !== 0) {
      const msg = (res.stderr || res.stdout || "").trim();
      throw new Error(`Installer for '${plugin.id}' failed (exit ${res.status}): ${msg}`);
    }
    if (!fs.existsSync(path.join(pluginTargetDir, "plugin.json"))) {
      throw new Error(`Installer completed for '${plugin.id}', but plugin.json was not found at '${pluginTargetDir}'.`);
    }
    return {
      id: plugin.id,
      status: action === "update" ? "updated" : "installed",
      driver: plugin.installDriver,
      targetPath: pluginTargetDir,
    };
  }

  // Fallback for installers (e.g. memory-harness) that only read GEMINI_HOME when custom --target-dir/--project is used
  const stageHome = fs.mkdtempSync(path.join(os.tmpdir(), `agy-suite-stage-${plugin.id}-`));
  try {
    const res = spawnSync(process.execPath, [installerPath, action], {
      encoding: "utf8",
      timeout: 60000,
      windowsHide: true,
      env: {
        ...process.env,
        GEMINI_HOME: stageHome,
        ANTIGRAVITY_LS_ADDRESS: "",
      },
    });
    if (res.status !== 0) {
      const msg = (res.stderr || res.stdout || "").trim();
      throw new Error(`Staged installer for '${plugin.id}' failed (exit ${res.status}): ${msg}`);
    }
    const stagedDir = path.join(stageHome, "config", "plugins", plugin.id);
    if (!fs.existsSync(path.join(stagedDir, "plugin.json"))) {
      throw new Error(`Staged install for '${plugin.id}' did not produce '${stagedDir}/plugin.json'.`);
    }
    const localRulePath = path.join(pluginTargetDir, "rules", "AGENTS.local.md");
    const preservedLocalRule = fs.existsSync(localRulePath) ? fs.readFileSync(localRulePath, "utf8") : null;
    fs.mkdirSync(pluginTargetDir, { recursive: true });
    copyRecursive(stagedDir, pluginTargetDir);
    if (preservedLocalRule !== null) {
      fs.mkdirSync(path.dirname(localRulePath), { recursive: true });
      fs.writeFileSync(localRulePath, preservedLocalRule, "utf8");
    }
    return {
      id: plugin.id,
      status: action === "update" ? "updated" : "installed",
      driver: plugin.installDriver,
      targetPath: pluginTargetDir,
    };
  } finally {
    fs.rmSync(stageHome, { recursive: true, force: true });
  }
}

function runPythonInstaller(plugin, srcDir, action, pluginTargetDir, options) {
  const pythonInfo = detectPython({ simulateNoPython: options.simulateNoPython });
  if (!pythonInfo.found) {
    return {
      id: plugin.id,
      status: "skipped",
      driver: plugin.installDriver,
      reason: pythonInfo.reason,
      hint: "Install Python >= 3.10 (on Windows check 'Add python.exe to PATH' and 'tcl/tk') from https://www.python.org/downloads/ and re-run.",
      targetPath: pluginTargetDir,
    };
  }

  const nodeWrapper = path.join(srcDir, "scripts", "install.mjs");
  if (fs.existsSync(nodeWrapper)) {
    const res = spawnSync(process.execPath, [nodeWrapper, action, "--target-dir", pluginTargetDir], {
      encoding: "utf8",
      timeout: 60000,
      windowsHide: true,
      env: {
        ...process.env,
        AGY_SUITE_PYTHON: pythonInfo.executable,
      },
    });
    if (res.status !== 0) {
      const msg = (res.stderr || res.stdout || "").trim();
      throw new Error(`Python wrapper installer for '${plugin.id}' failed (exit ${res.status}): ${msg}`);
    }
  } else {
    const setupLocalPath = path.join(srcDir, "setup_local.py");
    if (!fs.existsSync(setupLocalPath)) {
      throw new Error(`Missing setup_local.py in '${srcDir}' for '${plugin.id}'.`);
    }
    const res = spawnSync(pythonInfo.executable, ["-X", "utf8", setupLocalPath, "--target-dir", pluginTargetDir], {
      encoding: "utf8",
      timeout: 60000,
      windowsHide: true,
    });
    if (res.status !== 0) {
      const msg = (res.stderr || res.stdout || "").trim();
      throw new Error(`setup_local.py for '${plugin.id}' failed (exit ${res.status}): ${msg}`);
    }
  }

  if (!fs.existsSync(path.join(pluginTargetDir, "plugin.json"))) {
    throw new Error(`Installer completed for '${plugin.id}', but plugin.json was not found at '${pluginTargetDir}'.`);
  }

  return {
    id: plugin.id,
    status: action === "update" ? "updated" : "installed",
    driver: plugin.installDriver,
    targetPath: pluginTargetDir,
    python: pythonInfo.executable,
    pythonVersion: pythonInfo.version,
    hasTkinter: pythonInfo.hasTkinter,
  };
}

function deploySelf(pluginsRoot, options = {}) {
  const selfTargetDir = path.join(pluginsRoot, "antigravity-plugins");
  let srcDir = REPO_ROOT;
  if (options.localRoot) {
    const candidate = path.join(path.resolve(options.localRoot), "antigravity-plugins");
    if (fs.existsSync(path.join(candidate, "plugin.json"))) {
      srcDir = candidate;
    }
  }
  const sameDir = path.resolve(srcDir).toLowerCase() === path.resolve(selfTargetDir).toLowerCase();
  if (!sameDir) {
    fs.mkdirSync(selfTargetDir, { recursive: true });
    for (const item of SELF_COPY_ITEMS) {
      const src = path.join(srcDir, item);
      if (fs.existsSync(src)) {
        copyRecursive(src, path.join(selfTargetDir, item));
      }
    }
  }
  return {
    id: "antigravity-plugins",
    status: sameDir ? "already-in-place" : options.action === "update" ? "updated" : "installed",
    targetPath: selfTargetDir,
  };
}

function uninstallPluginTarget(id, pluginTargetDir) {
  if (fs.existsSync(pluginTargetDir)) {
    fs.rmSync(pluginTargetDir, { recursive: true, force: true });
    return { id, status: "uninstalled", targetPath: pluginTargetDir };
  }
  return { id, status: "not-installed", targetPath: pluginTargetDir };
}

async function callLsRpc(method, body) {
  const addr = process.env.ANTIGRAVITY_LS_ADDRESS?.trim() || "localhost:5387";
  const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN?.trim() || "";
  const url = `http://${addr}/exa.language_server_pb.LanguageServerService/${method}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Connect-Protocol-Version": "1",
      ...(csrf
        ? {
            "x-antigravity-csrf-token": csrf,
            "x-codeium-csrf-token": csrf,
          }
        : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(2500),
  });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} calling ${method}`);
  }
  return resp.json();
}

async function refreshLs(mcpServerNames = []) {
  try {
    const pluginsRes = await callLsRpc("GetAllPlugins", {});
    const plugins = Array.isArray(pluginsRes?.plugins) ? pluginsRes.plugins : [];
    for (const srv of mcpServerNames) {
      if (!srv) continue;
      await callLsRpc("RefreshMcpServers", { serverName: srv }).catch(() => null);
    }
    return {
      reachable: true,
      loadedPluginCount: plugins.length,
      refreshedServers: mcpServerNames.filter(Boolean),
    };
  } catch (err) {
    return {
      reachable: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function collectDoctorReport(catalog, options = {}) {
  const pluginsRoot = resolvePluginsRoot(options);
  const nodeVersion = process.version;
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const nodeOk = Number.isFinite(nodeMajor) && nodeMajor >= 20;
  const gitInfo = detectToolVersion("git", ["--version"]);
  const pythonInfo = detectPython({ simulateNoPython: options.simulateNoPython });
  const ghBin = findGhBinary();
  const ghInfo = ghBin ? detectToolVersion(ghBin, ["--version"]) : { available: false, version: null };
  const cuaDriverPath = findCuaDriverBin();

  const selfDir = path.join(pluginsRoot, "antigravity-plugins");
  const selfManifest = readJsonSafe(path.join(selfDir, "plugin.json"));
  const selfStatus = {
    id: "antigravity-plugins",
    installed: Boolean(selfManifest),
    version: selfManifest?.version || null,
    targetPath: selfDir,
    hasSkill: fs.existsSync(path.join(selfDir, "skills", "antigravity-suite", "SKILL.md")),
  };

  const pluginStatuses = catalog.plugins.map((plugin) => {
    const dir = path.join(pluginsRoot, plugin.id);
    const manifest = readJsonSafe(path.join(dir, "plugin.json"));
    const installed = Boolean(manifest);
    const hasHooks = fs.existsSync(path.join(dir, "hooks.json"));
    const hasMcpConfig = fs.existsSync(path.join(dir, "mcp_config.json"));
    const runtimeReady =
      plugin.runtime === "node"
        ? nodeOk && compareSemverMin(nodeVersion, plugin.minRuntime)
        : pythonInfo.found && compareSemverMin(pythonInfo.version, plugin.minRuntime);

    const extra = {};
    if (plugin.id === "agy-github") {
      extra.ghCliAvailable = ghInfo.available;
      extra.ghVersion = ghInfo.version;
    } else if (plugin.id === "agy-cua-desktop") {
      extra.cuaDriverFound = Boolean(cuaDriverPath);
      extra.cuaDriverPath = cuaDriverPath;
    } else if (plugin.id === "context-monitor") {
      extra.pythonBound = fs.existsSync(path.join(dir, "python_env.json"));
      extra.hasTkinter = pythonInfo.hasTkinter;
    } else if (plugin.id === "memory-harness") {
      extra.hasDistBundle = fs.existsSync(path.join(dir, "dist", "mcp-server.mjs"));
    }

    return {
      id: plugin.id,
      repoName: plugin.repoName,
      displayName: plugin.displayName,
      catalogVersion: plugin.version,
      runtime: plugin.runtime,
      minRuntime: plugin.minRuntime,
      installed,
      installedVersion: manifest?.version || null,
      hasHooks,
      hasMcpConfig,
      runtimeReady,
      targetPath: dir,
      extra,
    };
  });

  const postInstallHints = [];
  const ghState = pluginStatuses.find((p) => p.id === "agy-github");
  if (ghState?.installed) {
    if (!ghInfo.available) {
      postInstallHints.push({
        plugin: "agy-github",
        message:
          process.platform === "win32"
            ? "Install GitHub CLI (https://cli.github.com/), then run login.ps1 in the installed agy-github directory and verify with github_doctor."
            : "Install GitHub CLI (https://cli.github.com/), then run login.sh in the installed agy-github directory and verify with github_doctor.",
      });
    } else {
      postInstallHints.push({
        plugin: "agy-github",
        message:
          process.platform === "win32"
            ? "Run login.ps1 in the installed agy-github directory for one-time browser OAuth, then verify with github_doctor."
            : "Run login.sh in the installed agy-github directory for one-time browser OAuth, then verify with github_doctor.",
      });
    }
  }
  const cuaState = pluginStatuses.find((p) => p.id === "agy-cua-desktop");
  if (cuaState?.installed && !cuaDriverPath) {
    postInstallHints.push({
      plugin: "agy-cua-desktop",
      message:
        "Install Cua Driver via `node <pluginsRoot>/agy-cua-desktop/scripts/install.mjs install-driver` and verify with desktop_doctor.",
    });
  }
  if (!pythonInfo.found) {
    postInstallHints.push({
      plugin: "context-monitor",
      message:
        "Python >= 3.10 not detected (Windows Store WindowsApps stubs excluded). Install Python 3.12+ (with PATH and tcl/tk enabled on Windows) from https://www.python.org/downloads/ to enable context-monitor.",
    });
  } else if (process.platform === "win32" && !pythonInfo.hasTkinter) {
    postInstallHints.push({
      plugin: "context-monitor",
      message:
        "Detected Python >= 3.10 without tkinter; reinstall with tcl/tk enabled for the Windows top-bar overlay capsule.",
    });
  }

  return {
    ok: nodeOk,
    suite: catalog.suite,
    targetDir: pluginsRoot,
    runtime: {
      node: {
        version: nodeVersion,
        major: nodeMajor,
        ok: nodeOk,
      },
      git: gitInfo,
      python: pythonInfo,
    },
    self: selfStatus,
    plugins: pluginStatuses,
    postInstallHints,
  };
}

async function promptChecklist(catalog, action) {
  const items = catalog.plugins.map((p) => ({
    plugin: p,
    checked: action !== "uninstall",
  }));
  let cursor = 0;

  return new Promise((resolve, reject) => {
    readline.emitKeypressEvents(process.stdin);
    const wasRaw = Boolean(process.stdin.isRaw);
    process.stdin.setRawMode(true);
    process.stdin.resume();

    const render = (initial = false) => {
      if (!initial) {
        process.stdout.write(`\x1b[${items.length + 3}A`);
      }
      process.stdout.write("\x1b[0J");
      process.stdout.write(
        `\nSelect plugins to ${action} (↑/↓ move, Space toggle, a toggle all, Enter confirm, Esc cancel):\n`
      );
      items.forEach((item, idx) => {
        const pointer = idx === cursor ? ">" : " ";
        const box = item.checked ? "[x]" : "[ ]";
        const rt = `${item.plugin.runtime}>=${item.plugin.minRuntime}`;
        process.stdout.write(
          ` ${pointer} ${box} ${item.plugin.id.padEnd(18)} v${item.plugin.version.padEnd(7)} (${rt})\n`
        );
      });
      process.stdout.write("  Press Enter to continue...\n");
    };

    const cleanup = () => {
      process.stdin.removeListener("keypress", onKeypress);
      if (process.stdin.isTTY) {
        process.stdin.setRawMode(wasRaw);
      }
      process.stdin.pause();
    };

    const onKeypress = (str, key) => {
      if (!key) return;
      if (key.name === "c" && key.ctrl) {
        cleanup();
        reject(new Error("Selection cancelled by user."));
        return;
      }
      if (key.name === "escape" || key.name === "q") {
        cleanup();
        reject(new Error("Selection cancelled by user."));
        return;
      }
      if (key.name === "up" || key.name === "k") {
        cursor = (cursor - 1 + items.length) % items.length;
        render();
        return;
      }
      if (key.name === "down" || key.name === "j") {
        cursor = (cursor + 1) % items.length;
        render();
        return;
      }
      if (key.name === "space") {
        items[cursor].checked = !items[cursor].checked;
        render();
        return;
      }
      if (str === "a" || str === "A") {
        const allChecked = items.every((i) => i.checked);
        for (const item of items) item.checked = !allChecked;
        render();
        return;
      }
      if (key.name === "return" || key.name === "enter") {
        cleanup();
        process.stdout.write("\n");
        resolve(items.filter((i) => i.checked).map((i) => i.plugin));
      }
    };

    process.stdin.on("keypress", onKeypress);
    render(true);
  });
}

function parseCliArgs(argv) {
  let cmd = "install";
  let idx = 0;
  if (argv.length > 0 && !argv[0].startsWith("-")) {
    cmd = argv[0].toLowerCase();
    idx = 1;
  } else if (argv.includes("-h") || argv.includes("--help")) {
    cmd = "help";
  }

  if (!COMMANDS.has(cmd)) {
    throw new Error(`Unknown command '${cmd}'. Run with --help to see supported commands.`);
  }

  const opts = {
    cmd,
    preset: "",
    plugins: "",
    targetDir: "",
    projectDir: "",
    registryPath: DEFAULT_REGISTRY_PATH,
    localRoot: "",
    useLocal: false,
    allowLocalGit: false,
    skipSelf: false,
    includeSelf: false,
    simulateNoPython: false,
    noLs: false,
    json: false,
    yes: false,
  };

  for (; idx < argv.length; idx++) {
    const a = argv[idx];
    const readVal = (flag) => {
      if (a.startsWith(`${flag}=`)) {
        return a.slice(flag.length + 1);
      }
      const next = argv[idx + 1];
      if (!next || next.startsWith("-")) {
        throw new Error(`Option '${flag}' requires a value.`);
      }
      idx++;
      return next;
    };

    if (a === "-h" || a === "--help") {
      opts.cmd = "help";
    } else if (a === "--preset" || a.startsWith("--preset=")) {
      opts.preset = readVal("--preset");
    } else if (a === "--plugins" || a.startsWith("--plugins=")) {
      opts.plugins = readVal("--plugins");
    } else if (a === "--target-dir" || a.startsWith("--target-dir=") || a === "--target" || a.startsWith("--target=")) {
      const flagName = a.startsWith("--target-dir") ? "--target-dir" : "--target";
      opts.targetDir = readVal(flagName);
    } else if (a === "--project" || a.startsWith("--project=")) {
      opts.projectDir = readVal("--project");
    } else if (a === "--registry" || a.startsWith("--registry=")) {
      opts.registryPath = readVal("--registry");
    } else if (a === "--local" || a.startsWith("--local=")) {
      opts.useLocal = true;
      if (a.startsWith("--local=")) {
        opts.localRoot = a.slice("--local=".length);
      } else {
        const next = argv[idx + 1];
        if (next && !next.startsWith("-") && !COMMANDS.has(next.toLowerCase())) {
          opts.localRoot = next;
          idx++;
        } else {
          opts.localRoot = resolveDefaultLocalRoot();
        }
      }
    } else if (a === "--allow-local-git") {
      opts.allowLocalGit = true;
    } else if (a === "--skip-self") {
      opts.skipSelf = true;
    } else if (a === "--include-self" || a === "--with-self") {
      opts.includeSelf = true;
    } else if (a === "--simulate-no-python") {
      opts.simulateNoPython = true;
    } else if (a === "--no-ls") {
      opts.noLs = true;
    } else if (a === "--json") {
      opts.json = true;
    } else if (a === "--yes" || a === "-y") {
      opts.yes = true;
    } else {
      throw new Error(`Unknown option '${a}'. Run with --help to see valid flags.`);
    }
  }

  return opts;
}

function printHelp() {
  console.log(
    [
      "antigravity-plugins suite CLI (v0.1.0)",
      "",
      "Usage:",
      "  node scripts/suite.mjs <command> [options]",
      "",
      "Commands:",
      "  list [--json]                   List all plugins in the 1 + 4 suite catalog",
      "  presets [--json]                List suite presets (all, core-dev)",
      "  install [options]               Install selected plugins + portal meta-plugin",
      "  self-install [options]          Install only the antigravity-plugins portal skill",
      "  update [options]                Update selected plugins + portal meta-plugin",
      "  uninstall [options]             Uninstall selected plugins",
      "  doctor [--json]                 Diagnose Node, Git, Python >= 3.10, and installed plugins",
      "",
      "Options:",
      "  --preset <name>                 Preset to select (all | core-dev)",
      "  --plugins <csv>                 Comma-separated plugin IDs, repo names, or aliases",
      "  --local [workspaceRoot]         Install from sibling local workspace directories",
      "  --target-dir <dir>              Override target plugins root directory",
      "  --project <dir>                 Install into <dir>/.agents/plugins",
      "  --registry <path>               Custom suite-catalog.json path",
      "  --allow-local-git               Allow local bare/file:// Git repos (testing only)",
      "  --skip-self                     Skip deploying antigravity-plugins portal skill",
      "  --include-self                  Also remove antigravity-plugins on uninstall",
      "  --simulate-no-python            Simulate missing Python >= 3.10",
      "  --no-ls                         Skip Antigravity Language Server hot-refresh",
      "  --json                          Output machine-readable JSON",
      "  --yes, -y                       Accept default preset (all) non-interactively",
      "  -h, --help                      Show this help message",
    ].join("\n")
  );
}

function formatDoctorText(report) {
  const lines = [
    `Antigravity Suite Doctor (${report.suite.displayName})`,
    `Target Plugins Dir : ${report.targetDir}`,
    `Node.js            : ${report.runtime.node.version} (${report.runtime.node.ok ? "OK" : "REQUIRE >=20"})`,
    `Git                : ${report.runtime.git.available ? report.runtime.git.version : "NOT FOUND"}`,
    `Python >= 3.10     : ${
      report.runtime.python.found
        ? `${report.runtime.python.version} (${report.runtime.python.executable}, tkinter=${report.runtime.python.hasTkinter})`
        : `MISSING (${report.runtime.python.reason})`
    }`,
    `Portal Meta-Plugin : ${report.self.installed ? `installed v${report.self.version}` : "not installed"}`,
    "",
    "Suite Plugins:",
  ];
  for (const p of report.plugins) {
    const status = p.installed ? `installed v${p.installedVersion || p.catalogVersion}` : "not installed";
    lines.push(`  - ${p.id.padEnd(18)} [${p.runtime}>=${p.minRuntime}] ${status} (runtime=${p.runtimeReady ? "ready" : "missing"})`);
  }
  if (report.postInstallHints.length > 0) {
    lines.push("", "Actionable Next Steps:");
    for (const h of report.postInstallHints) {
      lines.push(`  * [${h.plugin}] ${h.message}`);
    }
  }
  return lines.join("\n");
}

async function main() {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  if (opts.cmd === "help" || opts.cmd === "-h" || opts.cmd === "--help") {
    printHelp();
    return;
  }

  const { catalog } = loadCatalog(opts.registryPath);

  if (opts.cmd === "list") {
    if (opts.json) {
      console.log(JSON.stringify({ schemaVersion: catalog.schemaVersion, suite: catalog.suite, plugins: catalog.plugins }, null, 2));
    } else {
      console.log(`${catalog.suite.displayName} (${catalog.plugins.length} plugins):`);
      for (const p of catalog.plugins) {
        console.log(`  - ${p.id} (${p.repoName}) v${p.version} [${p.runtime}>=${p.minRuntime}] aliases: ${(p.aliases || []).join(", ")}`);
      }
    }
    return;
  }

  if (opts.cmd === "presets") {
    if (opts.json) {
      console.log(JSON.stringify({ schemaVersion: catalog.schemaVersion, presets: catalog.presets }, null, 2));
    } else {
      for (const [name, ids] of Object.entries(catalog.presets)) {
        console.log(`${name}: ${ids.join(", ")}`);
      }
    }
    return;
  }

  if (opts.cmd === "doctor") {
    const report = collectDoctorReport(catalog, {
      targetDir: opts.targetDir,
      projectDir: opts.projectDir,
      simulateNoPython: opts.simulateNoPython,
    });
    const isCustomTarget = Boolean(opts.targetDir || opts.projectDir);
    if (!isCustomTarget && !opts.noLs) {
      report.ls = await refreshLs(catalog.plugins.map((p) => p.mcpServerName));
    }
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(formatDoctorText(report));
    }
    return;
  }

  const pluginsRoot = resolvePluginsRoot({ targetDir: opts.targetDir, projectDir: opts.projectDir });
  const isCustomTarget = Boolean(opts.targetDir || opts.projectDir);

  if (opts.cmd === "self-install") {
    const selfRes = deploySelf(pluginsRoot, {
      localRoot: opts.useLocal ? opts.localRoot : "",
      action: "install",
    });
    const ls = !isCustomTarget && !opts.noLs ? await refreshLs([]) : null;
    const payload = { ok: true, action: "self-install", targetDir: pluginsRoot, self: selfRes, ...(ls ? { ls } : {}) };
    console.log(opts.json ? JSON.stringify(payload, null, 2) : `Installed antigravity-plugins portal at ${selfRes.targetPath}`);
    return;
  }

  if (opts.preset && opts.plugins) {
    console.error("Error: Specify either --preset or --plugins, not both.");
    process.exit(1);
  }

  let selectedPlugins = [];
  let explicitSelf = false;

  try {
    if (opts.preset) {
      selectedPlugins = resolvePreset(catalog, opts.preset).plugins;
    } else if (opts.plugins) {
      const resolved = resolvePluginList(catalog, opts.plugins);
      selectedPlugins = resolved.plugins;
      explicitSelf = resolved.includeSelf;
    } else if (!opts.yes && !opts.json && process.stdin.isTTY && process.stdout.isTTY) {
      selectedPlugins = await promptChecklist(catalog, opts.cmd);
    } else {
      selectedPlugins = resolvePreset(catalog, "all").plugins;
    }
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  if (opts.cmd === "uninstall") {
    const results = [];
    for (const plugin of selectedPlugins) {
      const pluginTargetDir = path.join(pluginsRoot, plugin.id);
      results.push(uninstallPluginTarget(plugin.id, pluginTargetDir));
    }
    let selfResult = null;
    if (opts.includeSelf || explicitSelf) {
      selfResult = uninstallPluginTarget("antigravity-plugins", path.join(pluginsRoot, "antigravity-plugins"));
    }
    const payload = {
      ok: true,
      action: "uninstall",
      targetDir: pluginsRoot,
      results,
      ...(selfResult ? { self: selfResult } : {}),
    };
    if (opts.json) {
      console.log(JSON.stringify(payload, null, 2));
    } else {
      for (const r of results) {
        console.log(`[${r.status}] ${r.id} -> ${r.targetPath}`);
      }
      if (selfResult) {
        console.log(`[${selfResult.status}] ${selfResult.id} -> ${selfResult.targetPath}`);
      }
    }
    return;
  }

  // install | update
  const results = [];
  let hasFailures = false;

  for (const plugin of selectedPlugins) {
    const pluginTargetDir = path.join(pluginsRoot, plugin.id);
    if (plugin.installDriver === "python-setup-local") {
      const preflight = detectPython({ simulateNoPython: opts.simulateNoPython });
      if (!preflight.found) {
        results.push({
          id: plugin.id,
          status: "skipped",
          driver: plugin.installDriver,
          reason: preflight.reason,
          hint: "Install Python >= 3.10 (on Windows check 'Add python.exe to PATH' and 'tcl/tk') from https://www.python.org/downloads/ and re-run.",
          targetPath: pluginTargetDir,
        });
        continue;
      }
    }

    let clonedTempDir = "";
    try {
      const srcDir = opts.useLocal
        ? locateLocalPluginDir(plugin, opts.localRoot)
        : (clonedTempDir = clonePluginRepo(plugin, opts.allowLocalGit));

      if (plugin.installDriver === "node-install-mjs") {
        results.push(
          runNodeInstaller(plugin, srcDir, opts.cmd, pluginTargetDir, {
            isCustomTarget,
            projectDir: opts.projectDir,
          })
        );
      } else if (plugin.installDriver === "python-setup-local") {
        results.push(
          runPythonInstaller(plugin, srcDir, opts.cmd, pluginTargetDir, {
            simulateNoPython: opts.simulateNoPython,
          })
        );
      } else {
        throw new Error(`Unsupported installDriver '${plugin.installDriver}' for '${plugin.id}'.`);
      }
    } catch (err) {
      hasFailures = true;
      results.push({
        id: plugin.id,
        status: "failed",
        driver: plugin.installDriver,
        error: err instanceof Error ? err.message : String(err),
        targetPath: pluginTargetDir,
      });
    } finally {
      if (clonedTempDir) {
        fs.rmSync(clonedTempDir, { recursive: true, force: true });
      }
    }
  }

  let selfResult = null;
  if (!opts.skipSelf) {
    selfResult = deploySelf(pluginsRoot, {
      localRoot: opts.useLocal ? opts.localRoot : "",
      action: opts.cmd,
    });
  }

  const installedServers = results
    .filter((r) => r.status === "installed" || r.status === "updated")
    .map((r) => catalog.plugins.find((p) => p.id === r.id)?.mcpServerName)
    .filter(Boolean);

  const ls = !isCustomTarget && !opts.noLs ? await refreshLs(installedServers) : null;

  const onlySkippedSingle =
    selectedPlugins.length === 1 &&
    results.length === 1 &&
    results[0].status === "skipped" &&
    opts.skipSelf;

  const ok = !hasFailures && !onlySkippedSingle;
  const payload = {
    ok,
    action: opts.cmd,
    targetDir: pluginsRoot,
    results,
    ...(selfResult ? { self: selfResult } : {}),
    ...(ls ? { ls } : {}),
  };

  if (opts.json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    for (const r of results) {
      if (r.status === "skipped") {
        console.log(`[skipped] ${r.id}: ${r.reason}`);
        console.log(`          Hint: ${r.hint}`);
      } else if (r.status === "failed") {
        console.error(`[failed]  ${r.id}: ${r.error}`);
      } else {
        console.log(`[${r.status}] ${r.id} -> ${r.targetPath}`);
      }
    }
    if (selfResult) {
      console.log(`[${selfResult.status}] ${selfResult.id} -> ${selfResult.targetPath}`);
    }
    if (ls) {
      console.log(`Antigravity LS: ${ls.reachable ? "refreshed" : `offline (${ls.error})`}`);
    }
  }

  if (!ok) {
    process.exit(1);
  }
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
