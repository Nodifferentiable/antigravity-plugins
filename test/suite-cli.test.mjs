import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { detectPython, loadCatalog, resolvePluginList, validateRepoUrl } from "../scripts/suite.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SUITE_CLI = path.join(ROOT, "scripts", "suite.mjs");

function runSuite(args, envExtra = {}) {
  return spawnSync(process.execPath, [SUITE_CLI, ...args], {
    cwd: ROOT,
    encoding: "utf8",
    windowsHide: true,
    env: {
      ...process.env,
      ANTIGRAVITY_LS_ADDRESS: "",
      ...envExtra,
    },
  });
}

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function createNodeSpokeFiles(dir, id, version, driverFlavor) {
  fs.mkdirSync(path.join(dir, "scripts"), { recursive: true });
  fs.mkdirSync(path.join(dir, "rules"), { recursive: true });
  fs.writeFileSync(
    path.join(dir, "plugin.json"),
    JSON.stringify({ name: id, displayName: id, version }, null, 2) + "\n",
    "utf8"
  );
  fs.writeFileSync(path.join(dir, "rules", "AGENTS.md"), `# ${id} rules\n`, "utf8");

  let installScript = "";
  if (driverFlavor === "target-dir") {
    installScript = `
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const cmd = args[0] || "install";
const idx = args.indexOf("--target-dir");
const dst = idx >= 0 ? path.resolve(args[idx + 1]) : "";
if (!dst) process.exit(2);
if (cmd === "uninstall") {
  fs.rmSync(dst, { recursive: true, force: true });
  process.exit(0);
}
const localRule = path.join(dst, "rules", "AGENTS.local.md");
const saved = fs.existsSync(localRule) ? fs.readFileSync(localRule, "utf8") : null;
fs.mkdirSync(path.join(dst, "rules"), { recursive: true });
fs.copyFileSync(path.join(root, "plugin.json"), path.join(dst, "plugin.json"));
fs.copyFileSync(path.join(root, "rules", "AGENTS.md"), path.join(dst, "rules", "AGENTS.md"));
if (saved !== null) fs.writeFileSync(localRule, saved, "utf8");
console.log(JSON.stringify({ ok: true, cmd, dst }));
`;
  } else if (driverFlavor === "target") {
    installScript = `
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const cmd = args[0] || "install";
const idx = args.indexOf("--target");
const dst = idx >= 0 ? path.resolve(args[idx + 1]) : "";
if (!dst) process.exit(2);
if (cmd === "uninstall") {
  fs.rmSync(dst, { recursive: true, force: true });
  process.exit(0);
}
const localRule = path.join(dst, "rules", "AGENTS.local.md");
const saved = fs.existsSync(localRule) ? fs.readFileSync(localRule, "utf8") : null;
fs.mkdirSync(path.join(dst, "rules"), { recursive: true });
fs.copyFileSync(path.join(root, "plugin.json"), path.join(dst, "plugin.json"));
fs.copyFileSync(path.join(root, "rules", "AGENTS.md"), path.join(dst, "rules", "AGENTS.md"));
if (saved !== null) fs.writeFileSync(localRule, saved, "utf8");
console.log(JSON.stringify({ ok: true, cmd, dst }));
`;
  } else {
    installScript = `
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cmd = process.argv[2] || "install";
const dst = path.join(path.resolve(process.env.GEMINI_HOME), "config", "plugins", ${JSON.stringify(id)});
if (cmd === "uninstall") {
  fs.rmSync(dst, { recursive: true, force: true });
  process.exit(0);
}
fs.mkdirSync(path.join(dst, "rules"), { recursive: true });
fs.copyFileSync(path.join(root, "plugin.json"), path.join(dst, "plugin.json"));
fs.copyFileSync(path.join(root, "rules", "AGENTS.md"), path.join(dst, "rules", "AGENTS.md"));
console.log(JSON.stringify({ ok: true, cmd, dst }));
`;
  }
  fs.writeFileSync(path.join(dir, "scripts", "install.mjs"), installScript, "utf8");
}

function createPythonSpokeFiles(dir, version) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, "plugin.json"),
    JSON.stringify({ name: "context-monitor", displayName: "Context Monitor", version }, null, 2) + "\n",
    "utf8"
  );
  fs.writeFileSync(
    path.join(dir, "setup_local.py"),
    `import argparse, json, pathlib, shutil, sys
parser = argparse.ArgumentParser()
parser.add_argument("--target-dir", required=True)
args = parser.parse_args()
src = pathlib.Path(__file__).resolve().parent
dst = pathlib.Path(args.target_dir).resolve()
dst.mkdir(parents=True, exist_ok=True)
shutil.copy2(src / "plugin.json", dst / "plugin.json")
(dst / "python_env.json").write_text(json.dumps({"python": sys.executable}), encoding="utf-8")
print(json.dumps({"ok": True, "targetDir": str(dst)}))
`,
    "utf8"
  );
}

function initBareRepoFromWorktree(workDir, bareDir) {
  execFileSync("git", ["init", "--initial-branch=main"], { cwd: workDir, stdio: "ignore" });
  execFileSync("git", ["config", "user.name", "Suite Test"], { cwd: workDir, stdio: "ignore" });
  execFileSync("git", ["config", "user.email", "suite-test.invalid"], { cwd: workDir, stdio: "ignore" });
  execFileSync("git", ["add", "."], { cwd: workDir, stdio: "ignore" });
  execFileSync("git", ["commit", "-m", "init"], { cwd: workDir, stdio: "ignore" });
  execFileSync("git", ["init", "--bare", "--initial-branch=main", bareDir], { stdio: "ignore" });
  execFileSync("git", ["push", bareDir, "main:main"], { cwd: workDir, stdio: "ignore" });
  execFileSync("git", ["symbolic-ref", "HEAD", "refs/heads/main"], { cwd: bareDir, stdio: "ignore" });
}

test("1. list --json and presets --json expose exact 1+4 matrix and presets", () => {
  const listRes = runSuite(["list", "--json"]);
  assert.equal(listRes.status, 0, listRes.stderr);
  const listJson = JSON.parse(listRes.stdout);
  assert.equal(listJson.schemaVersion, 1);
  assert.deepEqual(
    listJson.plugins.map((p) => p.id),
    ["memory-harness", "context-monitor", "agy-cua-desktop", "agy-github"]
  );

  const presetsRes = runSuite(["presets", "--json"]);
  assert.equal(presetsRes.status, 0, presetsRes.stderr);
  const presetsJson = JSON.parse(presetsRes.stdout);
  assert.deepEqual(presetsJson.presets.all, [
    "memory-harness",
    "context-monitor",
    "agy-cua-desktop",
    "agy-github",
  ]);
  assert.deepEqual(presetsJson.presets["core-dev"], [
    "memory-harness",
    "context-monitor",
    "agy-github",
  ]);
});

test("2. alias matching is case-insensitive across id, repoName, and aliases", () => {
  const { catalog } = loadCatalog();
  const resolved = resolvePluginList(catalog, "MEMORY,gh,Desktop,agy-context-monitor");
  assert.deepEqual(
    resolved.plugins.map((p) => p.id),
    ["memory-harness", "agy-github", "agy-cua-desktop", "context-monitor"]
  );
  assert.throws(() => resolvePluginList(catalog, "nonexistent-plugin"), /Unknown plugin or alias/);
});

test("3. strict repository URL allowlist rejects untrusted URLs by default", () => {
  assert.equal(
    validateRepoUrl("https://github.com/antigravity-plugins/agy-github.git", false),
    "https://github.com/antigravity-plugins/agy-github.git"
  );
  assert.equal(
    validateRepoUrl("https://github.com/Nodifferentiable/agy-github.git", false),
    "https://github.com/Nodifferentiable/agy-github.git"
  );
  assert.throws(
    () => validateRepoUrl("https://github.com/untrusted-org/agy-github.git", false),
    /Blocked untrusted repository URL/
  );
  assert.throws(
    () => validateRepoUrl("file:///tmp/some-bare-repo.git", false),
    /Blocked untrusted repository URL/
  );
  assert.throws(
    () => validateRepoUrl("https://evil.example/repo.git", true),
    /Blocked repository URL/
  );
  assert.throws(() => validateRepoUrl("--upload-pack=evil", true), /must not start with '-'/);
});

test("4. isolated bare-Git lifecycle (allowlist enforcement, install, skip missing Python, update preserving AGENTS.local.md, self-install, uninstall)", () => {
  const scratch = makeTempDir("agy-suite-e2e-");
  try {
    const bareRoot = path.join(scratch, "bare");
    const workRoot = path.join(scratch, "work");
    const targetDir = path.join(scratch, "target-plugins");
    fs.mkdirSync(bareRoot, { recursive: true });
    fs.mkdirSync(workRoot, { recursive: true });

    const { catalog } = loadCatalog();
    const flavorById = {
      "memory-harness": "gemini-home",
      "agy-cua-desktop": "target",
      "agy-github": "target-dir",
    };

    const customCatalog = structuredClone(catalog);
    for (const plugin of customCatalog.plugins) {
      const workDir = path.join(workRoot, plugin.repoName);
      const bareDir = path.join(bareRoot, `${plugin.repoName}.git`);
      if (plugin.installDriver === "python-setup-local") {
        createPythonSpokeFiles(workDir, plugin.version);
      } else {
        createNodeSpokeFiles(workDir, plugin.id, plugin.version, flavorById[plugin.id]);
      }
      initBareRepoFromWorktree(workDir, bareDir);
      plugin.repo = pathToFileURL(bareDir).href;
    }

    const customRegistryPath = path.join(scratch, "custom-catalog.json");
    fs.writeFileSync(customRegistryPath, JSON.stringify(customCatalog, null, 2), "utf8");

    // 4a. Rejects file:// custom registry when --allow-local-git is NOT passed
    const blockedRes = runSuite([
      "install",
      "--registry",
      customRegistryPath,
      "--plugins",
      "gh",
      "--target-dir",
      targetDir,
      "--yes",
      "--no-ls",
    ]);
    assert.notEqual(blockedRes.status, 0);
    assert.match(blockedRes.stderr + blockedRes.stdout, /Blocked untrusted repository URL/);

    // 4b. Install preset=all with --simulate-no-python -> Node spokes + self install, context-monitor gracefully skipped
    const installRes = runSuite([
      "install",
      "--registry",
      customRegistryPath,
      "--preset",
      "all",
      "--allow-local-git",
      "--simulate-no-python",
      "--target-dir",
      targetDir,
      "--yes",
      "--json",
      "--no-ls",
    ]);
    assert.equal(installRes.status, 0, installRes.stderr || installRes.stdout);
    const installJson = JSON.parse(installRes.stdout);
    assert.equal(installJson.ok, true);
    assert.equal(installJson.self.id, "antigravity-plugins");
    assert.ok(fs.existsSync(path.join(targetDir, "antigravity-plugins", "plugin.json")));
    assert.ok(fs.existsSync(path.join(targetDir, "antigravity-plugins", "skills", "antigravity-suite", "SKILL.md")));

    const cmRes = installJson.results.find((r) => r.id === "context-monitor");
    assert.equal(cmRes.status, "skipped");
    assert.match(cmRes.hint, /python\.org/);
    assert.equal(fs.existsSync(path.join(targetDir, "context-monitor")), false);

    for (const id of ["memory-harness", "agy-cua-desktop", "agy-github"]) {
      const r = installJson.results.find((item) => item.id === id);
      assert.equal(r.status, "installed", `Expected ${id} to be installed`);
      assert.ok(fs.existsSync(path.join(targetDir, id, "plugin.json")));
      // Write custom AGENTS.local.md to verify preservation on update
      fs.writeFileSync(
        path.join(targetDir, id, "rules", "AGENTS.local.md"),
        `# Custom local rule for ${id}\n`,
        "utf8"
      );
    }

    // 4c. Update preserves rules/AGENTS.local.md
    const updateRes = runSuite([
      "update",
      "--registry",
      customRegistryPath,
      "--preset",
      "all",
      "--allow-local-git",
      "--simulate-no-python",
      "--target-dir",
      targetDir,
      "--yes",
      "--json",
      "--no-ls",
    ]);
    assert.equal(updateRes.status, 0, updateRes.stderr || updateRes.stdout);
    for (const id of ["memory-harness", "agy-cua-desktop", "agy-github"]) {
      const preserved = fs.readFileSync(path.join(targetDir, id, "rules", "AGENTS.local.md"), "utf8");
      assert.equal(preserved, `# Custom local rule for ${id}\n`);
    }

    // 4d. Real Python test if Python >= 3.10 is present on this machine
    const hostPython = detectPython();
    if (hostPython.found) {
      const pyRes = runSuite([
        "install",
        "--registry",
        customRegistryPath,
        "--plugins",
        "context-monitor",
        "--skip-self",
        "--allow-local-git",
        "--target-dir",
        targetDir,
        "--yes",
        "--json",
        "--no-ls",
      ]);
      assert.equal(pyRes.status, 0, pyRes.stderr || pyRes.stdout);
      assert.ok(fs.existsSync(path.join(targetDir, "context-monitor", "plugin.json")));
      assert.ok(fs.existsSync(path.join(targetDir, "context-monitor", "python_env.json")));
    }

    // 4e. doctor --json checks installed plugins cleanly
    const docRes = runSuite(["doctor", "--target-dir", targetDir, "--no-ls", "--json"]);
    assert.equal(docRes.status, 0, docRes.stderr);
    const docJson = JSON.parse(docRes.stdout);
    assert.equal(docJson.ok, true);
    assert.equal(docJson.self.installed, true);
    assert.equal(docJson.plugins.length, 4);
    assert.equal(docJson.plugins.find((p) => p.id === "agy-github").installed, true);
    assert.ok(Array.isArray(docJson.postInstallHints));

    // 4f. self-install into a clean isolated folder
    const selfTarget = path.join(scratch, "self-only");
    const selfRes = runSuite(["self-install", "--target-dir", selfTarget, "--no-ls", "--json"]);
    assert.equal(selfRes.status, 0, selfRes.stderr);
    assert.ok(fs.existsSync(path.join(selfTarget, "antigravity-plugins", "plugin.json")));

    // 4g. uninstall --preset all --include-self removes everything in targetDir
    const unRes = runSuite([
      "uninstall",
      "--preset",
      "all",
      "--include-self",
      "--target-dir",
      targetDir,
      "--yes",
      "--json",
    ]);
    assert.equal(unRes.status, 0, unRes.stderr);
    assert.equal(fs.existsSync(path.join(targetDir, "agy-github")), false);
    assert.equal(fs.existsSync(path.join(targetDir, "memory-harness")), false);
    assert.equal(fs.existsSync(path.join(targetDir, "antigravity-plugins")), false);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});

test("5. --local workspace mode installs from sibling directories without Git", () => {
  const scratch = makeTempDir("agy-suite-local-");
  try {
    const wsRoot = path.join(scratch, "ws");
    const targetDir = path.join(scratch, "out");
    createNodeSpokeFiles(path.join(wsRoot, "agy-memory-harness"), "memory-harness", "0.4.0", "gemini-home");
    createPythonSpokeFiles(path.join(wsRoot, "agy-context-monitor"), "1.0.0");
    createNodeSpokeFiles(path.join(wsRoot, "agy-cua-desktop"), "agy-cua-desktop", "0.2.0", "target");
    createNodeSpokeFiles(path.join(wsRoot, "agy-github"), "agy-github", "0.1.0", "target-dir");

    const res = runSuite([
      "install",
      "--local",
      wsRoot,
      "--preset",
      "core-dev",
      "--simulate-no-python",
      "--target-dir",
      targetDir,
      "--yes",
      "--json",
      "--no-ls",
    ]);
    assert.equal(res.status, 0, res.stderr || res.stdout);
    const json = JSON.parse(res.stdout);
    assert.equal(json.ok, true);
    assert.ok(fs.existsSync(path.join(targetDir, "memory-harness", "plugin.json")));
    assert.ok(fs.existsSync(path.join(targetDir, "agy-github", "plugin.json")));
    assert.equal(fs.existsSync(path.join(targetDir, "agy-cua-desktop")), false);
    assert.equal(json.results.find((r) => r.id === "context-monitor").status, "skipped");
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});
