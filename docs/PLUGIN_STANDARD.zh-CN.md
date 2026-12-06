# Antigravity 生产级插件六大工程规范

[English](./PLUGIN_STANDARD.md) · [返回首页](../README.zh-CN.md) · [跨插件协同手册](./PLAYBOOKS.zh-CN.md)

**`antigravity-plugins` 1 + 4 套件** 的每一个独立插件均在 Google Antigravity Desktop 2.0、IDE 与 `agy` CLI（Windows / macOS / Linux）实测通过以下六条不可妥协的工程标准。

---

## 规范 1 · `PreToolUse` 必须明确输出 `{"decision":"allow"}`（严禁返回空 `{}`）

- 在 Antigravity 的钩子调度语义中，放行或异常兜底时若仅输出空 `{}`，在部分链路与 `Turbo` 自动模式下可能引起语义歧义或放行失败。
- **硬性约束**：`hooks.json` 及其脚本在放行常规操作（Tier 0–1）或路径未命中兜底时，必须显式向 stdout 输出 `{"decision":"allow"}`，仅对确定性的高危变更与凭据外泄行为返回 `force_ask` 或 `deny`。
- 已在 `agy-github`（四级护栏）与 `agy-cua-desktop`（自指/密码库与高危确认）全量落地。

## 规范 2 · 无元字符的多路径兼容 `hooks.json` 加载器

- 直接在 `hooks.json` 命令中写 `$VAR`、`%VAR%`、`|`、`&`、`<`、`>`、反引号或硬编码 Windows 反斜杠，会在 `cmd.exe`、PowerShell 与 POSIX `/bin/sh` 之间频繁报错。
- **硬性约束**：统一使用不含任何 Shell 元字符（禁用 `[$%!<>|&`\\]`）的 `node -e` 多路径加载器，按顺序探测：
  1. `PLUGIN_ROOT`
  2. `AGY_PLUGIN_ROOT`
  3. `GEMINI_HOME/config/plugins/<id>`
  4. `~/.gemini/config/plugins/<id>`
  5. `.agents/plugins/<id>`
  6. `.`（本地仓库兜底）
- 同时校验 `plugin.json` 与入口脚本存在后再 `import(pathToFileURL(s).href)`，失败或未命中时统一兜底输出 `{"decision":"allow"}`。

## 规范 3 · 紧凑的常驻工具预算（`Eager <= 7`）与多模态子代理隔离

- **Schema 长度红线**：Antigravity 对常驻（Eager）工具定义长度极为敏感——例如原生 `cua-driver` 的 `get_window_state` 原始定义高达 `4,656` 字符导致超 `4,096` 字符被宿主静默丢弃，`agy-cua-desktop` 将其精简至 `305` 字符。
- **数量预算**：严格控制 Eager 工具数量 `<= 7`（`agy-cua-desktop`：`7 Eager + 45 Lazy`；`agy-github`：`2 Eager + 46+ 远程代理`；`antigravity-plugins` 总控：`0 MCP` 零常驻负载）。
- **视觉隔离**：大体积截图不直接进入主编程会话破坏 Prompt Cache，统一收口到带 `commandExecutionPolicy: off` 的 `cua-operator` 子代理并返回精简纯文本结果。

## 规范 4 · 零明文 OAuth 托管与沙盒证书兼容的 `fetch` 桥接

- 严禁将静态 PAT、API Key 写入 `mcp_config.json` 或仓库源码。
- 复用操作系统原生凭据库（Windows 凭据管理器 / macOS Keychain / Linux Keyring），在内存中按短 TTL（如 `60s`）按需读取 `gh auth token`。
- 在注入了本地代理根证书（`NODE_EXTRA_CA_CERTS` / `SSL_CERT_FILE`）的 Windows 终端沙盒中，Go 编译的二进制（如 `gh.exe`）往往报 `x509` 未知证书错误；关键网络桥接统一采用原生信任 `NODE_EXTRA_CA_CERTS` 的 Node `fetch`，并配合域名白名单、`redirect: "manual"` 跳转复核与报错脱敏。

## 规范 5 · 零运行期第三方依赖、预编译 `dist/` 与全量 LF 脚本卫生

- **零运行期 `dependencies`**：Node 插件（`>= 20.0.0`）仅使用 `node:*` 标准库，Python 插件（`>= 3.10`）仅使用标准库，彻底消除一键安装时的 `npm install` 等待与传递依赖供应链风险。
- TypeScript 仓库提交精简的 `dist/*.mjs` 预构建单文件产物，保证 `git clone --depth 1` 开箱即用。
- 通过 `.gitattributes` 强制 `*.sh text eol=lf`、`*.ps1 text eol=crlf`，配套管道安全的一键安装脚本（`irm ... | iex` / `curl ... | sh`）与标准 `doctor` 体检子命令。

## 规范 6 · 中英双语文档、自适应明暗 SVG 与自动化隐私门禁

- 标配 **`README.md`** + **`README.zh-CN.md`**、**`INSTALL_FOR_AGENT.md`** 以及带 `<picture>` 自适应明暗/中英配色的 `assets/*.svg` 架构图与图标。
- 在每个仓库标配自动化隐私与完整性测试（`node --test`），持续把关：
  - 零邮箱、零明文令牌/私钥、零个人本机路径残留；
  - `plugin.json` / `mcp_config.json` / `hooks.json` / `SKILL.md` / SVG 合法性校验；
  - Markdown 相对链接零死链校验，以及所有 `.sh` 文件严格纯 LF 换行校验；
  - 覆盖 Linux / Windows / macOS 的 GitHub Actions CI（含 PowerShell AST 解析与 `sh -n` 语法校验）。
