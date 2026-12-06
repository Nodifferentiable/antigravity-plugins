import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function globMatchesAny(pattern) {
  const normalized = pattern.replace(/\\/g, "/");
  if (!normalized.includes("*")) {
    return fs.existsSync(path.join(ROOT, normalized));
  }
  const dirPart = normalized.slice(0, normalized.lastIndexOf("/"));
  const extPart = normalized.slice(normalized.lastIndexOf("*"));
  const targetDir = path.join(ROOT, dirPart);
  if (!fs.existsSync(targetDir)) return false;
  return fs.readdirSync(targetDir).some((f) => f.endsWith(extPart.slice(1)));
}

test("1. Zero emails, zero secret tokens, zero personal markers, and zero excluded plugin references", () => {
  const files = walkFiles(ROOT);
  const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  const tokenRe = new RegExp(
    [
      "\\b(?:",
      "gh[pousr]_[A-Za-z0-9_]{12,}|",
      "github_pat_[A-Za-z0-9_]{12,}|",
      "AKIA[0-9A-Z]{16}|",
      "sk-[A-Za-z0-9]{20,}",
      ")\\b",
    ].join("")
  );
  const pemHeader = ["-----BEGIN ", "PRIVATE KEY-----"].join("");
  const rsaHeader = ["-----BEGIN RSA ", "PRIVATE KEY-----"].join("");
  const sshHeader = ["-----BEGIN OPENSSH ", "PRIVATE KEY-----"].join("");

  const bannedLiterals = [
    ["c", "wh"].join(""),
    ["qq", ".com"].join(""),
    ["doun", "ment"].join(""),
    ["compile", "app"].join(""),
    ["npm", "mirror"].join(""),
    ["C:\\", "Us", "ers"].join(""),
    ["f:\\", "Doun", "ment"].join(""),
    ["E:\\", "Compile", "APP"].join(""),
    ["agy", "-", "fast"].join(""),
    ["agy", "_", "fast"].join(""),
  ];

  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    const content = fs.readFileSync(file, "utf8");
    const lower = content.toLowerCase();

    assert.equal(emailRe.test(content), false, `Found email address in ${rel}`);
    assert.equal(tokenRe.test(content), false, `Found secret token literal in ${rel}`);
    assert.equal(content.includes(pemHeader), false, `Found private key header in ${rel}`);
    assert.equal(content.includes(rsaHeader), false, `Found RSA private key header in ${rel}`);
    assert.equal(content.includes(sshHeader), false, `Found OpenSSH private key header in ${rel}`);

    for (const marker of bannedLiterals) {
      assert.equal(
        lower.includes(marker.toLowerCase()),
        false,
        `Found forbidden marker '${marker}' in ${rel}`
      );
    }
  }
});

test("2. Skill-only zero-overhead plugin.json, package.json, catalog, SVGs, links, and LF .sh hygiene", () => {
  // Confirm zero MCP/Hook/Rule/Agent runtime overhead on portal meta-plugin
  assert.equal(fs.existsSync(path.join(ROOT, "mcp_config.json")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "hooks.json")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "rules")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "agents")), false);

  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, "plugin.json"), "utf8"));
  assert.equal(plugin.name, "antigravity-plugins");
  assert.equal(plugin.version, "0.1.0");
  assert.equal(plugin.license, "MIT");
  assert.equal(plugin.author?.name, "Nodifferentiable");
  assert.ok(!JSON.stringify(plugin.author || {}).includes("@"));
  assert.ok(fs.existsSync(path.join(ROOT, plugin.logo)));

  const skillPath = path.join(ROOT, "skills", "antigravity-suite", "SKILL.md");
  assert.ok(fs.existsSync(skillPath), "Missing skills/antigravity-suite/SKILL.md");
  const skillText = fs.readFileSync(skillPath, "utf8");
  assert.match(skillText, /^---\r?\nname:\s*antigravity-suite\r?\ndescription:/);

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.name, "antigravity-plugins");
  assert.equal(pkg.version, "0.1.0");
  assert.ok(!pkg.dependencies || Object.keys(pkg.dependencies).length === 0);
  assert.ok(!pkg.devDependencies || Object.keys(pkg.devDependencies).length === 0);
  assert.ok(!JSON.stringify(pkg.author || {}).includes("@"));
  assert.ok(!JSON.stringify(pkg.contributors || []).includes("@"));
  assert.deepEqual(
    (pkg.contributors || []).map((c) => c.name),
    ["Nodifferentiable", "huxin-li"]
  );
  for (const binTarget of Object.values(pkg.bin || {})) {
    assert.ok(fs.existsSync(path.join(ROOT, binTarget)), `Missing bin target: ${binTarget}`);
  }
  for (const fileEntry of pkg.files || []) {
    assert.ok(globMatchesAny(fileEntry), `package.json files pattern matches nothing: ${fileEntry}`);
  }

  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "registry", "suite-catalog.json"), "utf8"));
  assert.equal(catalog.schemaVersion, 1);
  assert.equal(catalog.plugins.length, 4);
  assert.deepEqual(catalog.presets.all, ["memory-harness", "context-monitor", "agy-cua-desktop", "agy-github"]);
  assert.deepEqual(catalog.presets["core-dev"], ["memory-harness", "context-monitor", "agy-github"]);

  const requiredSvgs = [
    "logo.svg",
    "logo-dark.svg",
    "logo-light.svg",
    "architecture-dark.svg",
    "architecture-light.svg",
    "architecture-zh-dark.svg",
    "architecture-zh-light.svg",
  ];
  for (const sf of requiredSvgs) {
    const svgPath = path.join(ROOT, "assets", sf);
    assert.ok(fs.existsSync(svgPath), `Missing SVG asset: assets/${sf}`);
    const rawSvg = fs.readFileSync(svgPath, "utf8").trim();
    assert.ok(rawSvg.startsWith("<svg"), `${sf} must start with <svg`);
    assert.ok(rawSvg.endsWith("</svg>"), `${sf} must end with </svg>`);
  }

  // Verify all relative Markdown links and media targets resolve from each document's directory
  const mdDocs = [
    "README.md",
    "README.zh-CN.md",
    "INSTALL_FOR_AGENT.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
    "skills/antigravity-suite/SKILL.md",
    "docs/PLAYBOOKS.md",
    "docs/PLAYBOOKS.zh-CN.md",
    "docs/PLUGIN_STANDARD.md",
    "docs/PLUGIN_STANDARD.zh-CN.md",
  ];
  for (const relDoc of mdDocs) {
    const docAbs = path.join(ROOT, relDoc);
    assert.ok(fs.existsSync(docAbs), `Missing documentation file: ${relDoc}`);
    const docText = fs.readFileSync(docAbs, "utf8");
    const baseDir = path.dirname(docAbs);
    for (const m of docText.matchAll(/(?:\]\(|src="|srcset=")([^)"#\s]+)(?:[#"][^)"\s]*)?[)"]/g)) {
      const target = m[1];
      if (/^(?:https?:|mailto:|file:|#)/i.test(target)) continue;
      assert.ok(fs.existsSync(path.join(baseDir, target)), `${relDoc} broken relative reference: ${target}`);
    }
  }

  // Verify all *.sh scripts use LF-only line endings
  for (const file of walkFiles(ROOT)) {
    if (file.endsWith(".sh")) {
      const raw = fs.readFileSync(file, "utf8");
      assert.equal(raw.includes("\r\n"), false, `Shell script must use LF-only endings: ${path.relative(ROOT, file)}`);
    }
  }
});
