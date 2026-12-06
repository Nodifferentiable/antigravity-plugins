<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/logo-light.svg" />
  <img src="assets/logo.svg" alt="antigravity-plugins logo" width="88" />
</picture>

# antigravity-plugins

**Google Antigravity 1 + 4 全栈原生插件套件旗舰门户 — 零开销纯技能元插件、跨平台总控安装器与全栈工程规范**

[![版本](https://img.shields.io/github/v/tag/antigravity-plugins/antigravity-plugins?label=version&sort=semver&style=flat-square&color=38BDF8&labelColor=0F172A)](CHANGELOG.md)
[![CI](https://img.shields.io/github/actions/workflow/status/antigravity-plugins/antigravity-plugins/ci.yml?branch=main&label=CI&style=flat-square&logo=githubactions&logoColor=white&labelColor=0F172A)](https://github.com/antigravity-plugins/antigravity-plugins/actions/workflows/ci.yml)
[![GitHub Stars](https://img.shields.io/github/stars/antigravity-plugins/antigravity-plugins?style=flat-square&color=FACC15&labelColor=0F172A)](https://github.com/antigravity-plugins/antigravity-plugins/stargazers)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-22C55E?style=flat-square&logo=node.js&logoColor=white&labelColor=0F172A)](#快速安装)
[![Python >= 3.10](https://img.shields.io/badge/python-%3E%3D3.10%20(可选)-34D399?style=flat-square&logo=python&logoColor=white&labelColor=0F172A)](#快速安装)
[![零运行期依赖](https://img.shields.io/badge/runtime%20deps-0-38BDF8?style=flat-square&labelColor=0F172A)](#六大工程规范)
[![支持平台](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-64748B?style=flat-square&labelColor=0F172A)](#快速安装)
[![交互官网](https://img.shields.io/badge/studio-antigravity--plugins.github.io-0052FF?style=flat-square&labelColor=0F172A)](https://antigravity-plugins.github.io)
[![MIT 协议](https://img.shields.io/badge/license-MIT-22C55E?style=flat-square&labelColor=0F172A)](LICENSE)

[English](README.md) · 简体中文 · [官网交互面板](https://antigravity-plugins.github.io) · [1 + 4 架构](#1--4-全栈套件架构) · [内置技能矩阵](#5-个按需触发-slash-skills--4-款运行时插件) · [快速安装](#快速安装) · [插件矩阵](#四大核心插件全景展示) · [预设对比](#预设方案与别名对照) · [协同手册](docs/PLAYBOOKS.zh-CN.md) · [工程规范](docs/PLUGIN_STANDARD.zh-CN.md) · [常见问题](#常见问题)

</div>

<br />

**`antigravity-plugins`** 是面向 **Google Antigravity**（Desktop 2.0、IDE 与 `agy` CLI）的 **1 + 4 纯原创插件矩阵总控门户**：本身严格保持为**零开销纯技能元插件**（`0` MCP 服务、`0` Hook 钩子、`0` 常驻规则），以一条跨平台命令协同部署与编排四大独立原生插件——**[`agy-memory-harness`](https://github.com/antigravity-plugins/agy-memory-harness)**、**[`agy-context-monitor`](https://github.com/antigravity-plugins/agy-context-monitor)**、**[`agy-cua-desktop`](https://github.com/antigravity-plugins/agy-cua-desktop)** 与 **[`agy-github`](https://github.com/antigravity-plugins/agy-github)**。

| 元插件常驻开销 | 套件矩阵拓扑 | 运行期第三方依赖 | `Turbo` 自动模式风控 |
| :---: | :---: | :---: | :---: |
| **0 基准消耗**<br><sub>`0` MCP · `0` Hooks · `0` 常驻规则</sub> | **1 + 4 协同矩阵**<br><sub>1 个总控门户 + 4 个独立纯原创插件</sub> | **0 外部包依赖**<br><sub>零依赖 Node `>=20` ESM + 可选 Python `>=3.10`</sub> | **双层硬护栏就绪**<br><sub>GitHub 四级护栏 + CUA 自指/密码库隔离</sub> |

---

## 1 + 4 全栈套件架构

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/architecture-zh-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/architecture-zh-light.svg" />
    <img alt="antigravity-plugins 1 + 4 全栈套件架构图" src="assets/architecture-zh-light.svg" width="100%" />
  </picture>
</p>

4 个插件仓库各自独立维护、零耦合，既可单仓独立安装，也可通过本门户仓的 `scripts/suite.mjs` 按预设或别名批量部署到 `~/.gemini/config/plugins/`（或仓库级 `.agents/plugins/`）。

## 5 个按需触发 `/slash` Skills + 4 款运行时插件

一次安装即可同时获得 **5 个零常驻消耗的按需斜杠技能** 与 **4 款沙盒级运行时插件**：

| 斜杠技能 (Skill) | 触发场景与作用 | 配套运行时插件 |
| :--- | :--- | :--- |
| **`/antigravity-suite`** | 对话内一键体检、安装、升级、切换预设或排查全套环境 | [`antigravity-plugins`](https://github.com/antigravity-plugins/antigravity-plugins) *(0 MCP / 0 Hooks)* |
| **`/memory-harness`** | 管理五轨零污染记忆、原生规则工作台、实时轨迹与待办 | [`agy-memory-harness`](https://github.com/antigravity-plugins/agy-memory-harness) (`memory-harness_harness`) |
| **`/context-monitor`** | 查看精确上下文占用、三类缓存命中率、等效额度与 `tok/s` | [`agy-context-monitor`](https://github.com/antigravity-plugins/agy-context-monitor) (`context-monitor_monitor`) |
| **`/cua-desktop`** | 后台无头操控桌面软件与已登录 Chrome/Edge（`<150ms` COM） | [`agy-cua-desktop`](https://github.com/antigravity-plugins/agy-cua-desktop) (`agy-cua-desktop_cua`) |
| **`/github`** | 在 `Turbo` 四级安全护栏下接管仓库、PR、Issues 与 Actions | [`agy-github`](https://github.com/antigravity-plugins/agy-github) (`agy-github_github`) |

---

## 快速安装

**环境要求**：**Node.js >= 20** + **Git** *(Python >= 3.10 为可选项：若未安装或仅有 Windows Store 占位符，安装器会优雅跳过 `context-monitor` 并给出清晰提示，其余 Node 插件照常成功安装)*。

### Windows（PowerShell）

```powershell
# 一键安装完整 1 + 4 套件（终端自动交互多选，管道模式默认安装 all）
irm https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.ps1 | iex

# 仅安装核心开发套件（memory-harness + context-monitor + agy-github）
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.ps1))) --preset core-dev --yes
```

### macOS / Linux

```bash
# 一键安装完整 1 + 4 套件
curl -fsSL https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.sh | sh

# 仅安装核心开发套件（core-dev）
curl -fsSL https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/install.sh | sh -s -- --preset core-dev --yes
```

<details>
<summary>更多安装方式（交互多选清单、本地同级目录 <code>--local</code>、按仓库安装、<code>agy</code> CLI、让 Agent 自动安装）</summary>

#### 终端交互多选菜单（`↑`/`↓` 移动、`Space` 勾选、`a` 全选、`Enter` 确认）
```bash
git clone --depth 1 https://github.com/antigravity-plugins/antigravity-plugins.git
cd antigravity-plugins
node scripts/suite.mjs install
```

#### 从同级工作区本地目录批量部署（`--local`）
```bash
node scripts/suite.mjs install --local --preset all --yes
```

#### 安装到指定代码仓库（`.agents/plugins/`）
```bash
node scripts/suite.mjs install --project /path/to/your-repo --preset core-dev --yes
```

#### 使用 `agy` 官方 CLI 挂载门户元插件
```bash
agy plugin install /path/to/antigravity-plugins
agy plugin enable antigravity-plugins
```

#### 直接让 Antigravity Agent 自动安装
完整指引见 [INSTALL_FOR_AGENT.md](INSTALL_FOR_AGENT.md)，或在对话中输入：
```text
请按照 https://raw.githubusercontent.com/antigravity-plugins/antigravity-plugins/main/INSTALL_FOR_AGENT.md 安装 antigravity-plugins 套件，并用 `doctor --json` 汇报体检结果。
```

</details>

### 一键体检与安装后引导（`doctor`）

```bash
node ~/.gemini/config/plugins/antigravity-plugins/scripts/suite.mjs doctor
```

- **`agy-github`**：安装后在终端运行一次 `login.ps1`（Windows）或 `login.sh`（macOS/Linux）完成系统凭据库浏览器 OAuth 授权，并用 `github_doctor` 验证。
- **`agy-cua-desktop`**：若本机尚未安装 `cua-driver`，运行 `node ~/.gemini/config/plugins/agy-cua-desktop/scripts/install.mjs install-driver`，随后用 `desktop_doctor` 验证。

---

## 四大核心插件全景展示

### 1. [`memory-harness`](https://github.com/antigravity-plugins/agy-memory-harness)（`v0.4.0` · 认知记忆与技能工作台）
> **Antigravity 原生增强伴侣** —— 与官方 Overview、`/swarm`、`/learn` 深度互补而不重复造轮子。
- **实时会话与工作区跟随**：随正在运行或历史选中的会话自动同步切换轨迹透视、`.agents/skills`、`.agents/rules`、`KEY.md`、`PROJECT_LOG.md` 与项目待办。
- **项目 ⇄ 全局可视化技能工坊**：双栏管理项目技能与全局技能，支持可视化新建、多文件内联编辑、1 键升降级（Promote/Demote）、从只读插件/内置技能一键 Fork 派生以及中文对照翻译。
- **零工具钩子延迟的三泳道轨迹透视**：直接解析原生 `transcript.jsonl` 时间戳绘制 `In / Model / Tool` 耗时分布与第 0 行生效规则全景快照（含 `20,000` Token 规则预算条），支持 `Thinking` 思考块一键译为中文。
- **零 Git 污染五轨记忆**：`Stop` 钩子以 `0` 模型 Token 自动记录工作流水，`KEY.md` 项目记忆不脏仓库 `git status`，并支持一键导出为原生规则。

### 2. [`context-monitor`](https://github.com/antigravity-plugins/agy-context-monitor)（`v1.0.0` · 上下文与算力遥测层）
> **零侵入原生可观测插件** —— 不修改 Antigravity 客户端任何核心程序文件。
- **真实上下文占用与 `/compact` 提醒**：直读 `transcript.jsonl` 中的 `input_tokens + cache_read_tokens + output_tokens`，对比软上限阈值（默认 `200k` / `1M` 窗口）精准提示压缩时机。
- **三类缓存命中率分析**：同步追踪**最新单步**、**会话整体**与**热身之后**（跳过第 1 步冷启动）缓存命中率与累计节省 Token。
- **`1 : 0.1 : 5` 等效额度与毫秒级 `tok/s`**：按公开 API 比例折算单轮与今日跨会话消耗，结合 `PreInvocation` / `PostInvocation` / `Stop` 钩子精确计算生成速度（`tok/s`）。
- **Windows 顶栏常驻胶囊 + 右侧实时面板 + 每轮零 Token 状态条**：支持 6 套主题、左右拖拽调位、Aux Pane 趋势图与不耗费模型上下文的底部状态行。

### 3. [`agy-cua-desktop`](https://github.com/antigravity-plugins/agy-cua-desktop)（`v0.2.0` · 本机桌面与已登录浏览器 CUA 层）
> **「脚本优先、后台不抢鼠标」的跨平台 Computer Use** —— 基于官方 Cua Driver 驱动 Windows / macOS / Linux。
- **`<150 ms` 零截图 COM 内省**：`desktop_fast_context` 瞬间枚举带 `self`/`vault` 安全标记的窗口列表，以及 Windows 文件资源管理器路径、高亮选中文件、Excel/Word/PPT 活动文档和剪贴板格式。
- **紧凑两层 MCP 裁剪（`7 Eager + 45 Lazy`）**：将 `get_window_state` 从 `4,656` 字符压缩到 `305` 字符彻底解决超 `4,096` 字符被宿主丢弃问题，并通过 `run_steps` / `run_script` 单轮批处理 `1..64` 个桌面操作。
- **后台无头投递 + 本机已登录浏览器联动（`browser_*`）**：配备 `120 ms` 物理鼠标防撞退避让你在编程时不被打扰，同时直接驱动已登录企业 SSO/2FA 的 Chrome/Edge 标签页。
- **`cua-operator` 多模态隔离与双层护栏**：所有视觉循环隔离在 `commandExecutionPolicy: off` 的子代理中；读写硬禁 `1Password` / `Bitwarden` / `KeePass` / UAC 与自指目标，高危点击弹原生 `force_ask` 确认。

### 4. [`agy-github`](https://github.com/antigravity-plugins/agy-github)（`v0.1.0` · GitHub 全权接入与硬护栏）
> **零明文系统凭据库 OAuth 桥接 + 四级 `Turbo` 硬护栏** —— 让 AI 安全托管仓库、PR、Issues 与 Actions。
- **零明文配置 + 官方远程 MCP 热加载**：不在 `mcp_config.json` 写死静态 PAT，仅在内存读取 `gh auth token`（60 秒缓存），登录后通过 `notifications/tools/list_changed` 免重启热加载 **46+ GitHub 官方远程工具**。
- **兼容 Windows 沙盒代理证书的 `github_api`**：采用原生信任 `NODE_EXTRA_CA_CERTS` 的 Node `fetch` 实现全量 REST v3（自动沿 `Link` 翻页）与 GraphQL v4，彻底避开 Go 版 `gh.exe` 在代理沙盒中的 `x509` 报错。
- **四级 `PreToolUse` 安全模型**：只读与 `feat/*` 分支明确输出 `{"decision":"allow"}` 零弹窗放行；删库/改可见性/强推/直写 `main`/合并 PR/改 Secrets/发正式 Release 强制弹出 `force_ask`；印 Token 与读 `hosts.yml` 直接 `deny`，并支持 `$(...)`、`cmd /c`、`sh -c` 与 `-EncodedCommand` 递归解包。

---

## 预设方案与别名对照

| 预设 / 参数 | 包含插件 | 适用场景 |
| :--- | :--- | :--- |
| **`--preset all`** *（默认）* | `memory-harness`、`context-monitor`、`agy-cua-desktop`、`agy-github` | 全栈主力工作站（记忆 + 监控 + 桌面自动化 + GitHub） |
| **`--preset core-dev`** | `memory-harness`、`context-monitor`、`agy-github` | 纯编码与 GitHub 协作（不装桌面 GUI 自动化） |
| **`--plugins <csv>`** | 按 ID、仓库名或别名大小写不敏感匹配任意子集 | 精准安装、升级或卸载单个/多个插件 |
| **`self-install`** | 仅部署 `antigravity-plugins` 门户自身（`0` MCP / `0` Hook / `0` 规则） | 仅启用 `/antigravity-suite` 技能手册与 `suite.mjs` CLI |

<details>
<summary>支持的别名映射表（<code>--plugins</code> 大小写不敏感）</summary>

| 插件 ID | 仓库名 | 可用别名 | 运行时要求 |
| :--- | :--- | :--- | :--- |
| `memory-harness` | `agy-memory-harness` | `memory`, `harness`, `agy-memory-harness` | Node `>= 20.0.0` |
| `context-monitor` | `agy-context-monitor` | `monitor`, `context`, `agy-context-monitor` | Python `>= 3.10.0` |
| `agy-cua-desktop` | `agy-cua-desktop` | `cua`, `desktop`, `cua-desktop` | Node `>= 20.0.0` |
| `agy-github` | `agy-github` | `github`, `gh` | Node `>= 20.0.0` |

</details>

---

## 跨插件协同实战手册

完整操作流与命令详见 **[docs/PLAYBOOKS.zh-CN.md](docs/PLAYBOOKS.zh-CN.md)**（[English](docs/PLAYBOOKS.md)）：

1. **全栈特性交付**：`memory-harness` 自动衔接 `KEY.md` 与 `PROJECT_LOG.md`，`context-monitor` 盯紧缓存率与 `/compact` 软线，`agy-github` 护航分支 PR 与 CI 排障。
2. **本机桌面与已登录浏览器采集 → PR**：`agy-cua-desktop` 后台无头采数，`agy-github` 纯净入库并受控提 PR，`memory-harness` 将 SOP 沉淀为团队技能。
3. **长会话成本调优与轨迹复盘**：在 `context-monitor` 捕捉缓存掉坡，在 `memory-harness` 透视第 0 行规则预算与三泳道耗时并裁剪冗余规则。
4. **新成员一键装机与仓库级规范**：用 `suite.mjs install --project` 一键落盘，统一导出 `.agents/rules/` 并用 `agy-github policy` 锁定分支保护。

---

## 六大工程规范

完整工程约束详见 **[docs/PLUGIN_STANDARD.zh-CN.md](docs/PLUGIN_STANDARD.zh-CN.md)**（[English](docs/PLUGIN_STANDARD.md)）：

1. **`PreToolUse` 显式输出 `{"decision":"allow"}`**，严禁返回空 `{}`。
2. **无 Shell 元字符的多路径 `hooks.json` 加载器**，统一兼容 Windows / macOS / Linux。
3. **紧凑 Eager 工具预算（`<= 7`）** 与多模态子代理隔离（`cua-operator`）。
4. **零明文 OAuth 托管与兼容沙盒代理证书的 Node `fetch`**（含 SSRF 白名单）。
5. **零运行期第三方依赖**、预编译 `dist/` 与全量 LF 换行 `.sh` 脚本卫生。
6. **中英双语文档、自适应明暗 SVG 与自动化隐私门禁**，在三大平台 CI 持续校验。

---

## 致谢与作者

由 **[Nodifferentiable](https://github.com/Nodifferentiable)** 与 **[huxin-li](https://github.com/huxin-li)** 原创设计与共同维护。

---

## 常见问题

<details>
<summary><strong>1. 本机尚未安装 Python >= 3.10 时运行全套安装会报错中断吗？</strong></summary>

不会。`scripts/suite.mjs` 在探测真实 Python `>= 3.10` 时会自动排除 Windows Store `WindowsApps` 假快捷方式；在执行 `--preset all` 或 `--preset core-dev` 时若未检测到可用 Python，会优雅将 `context-monitor` 标记为 `skipped` 并输出清晰安装提示，其余所有 Node.js 插件均正常安装成功。

</details>

<details>
<summary><strong>2. 安装 <code>antigravity-plugins</code> 本身会拖慢启动或占用上下文吗？</strong></summary>

完全不会。`antigravity-plugins` 本身是不含任何 `mcp_config.json`、`hooks.json` 或 `rules/` 的纯技能元插件，仅在需要时按需激活 `/antigravity-suite` 指引。

</details>

<details>
<summary><strong>3. 安装器会修改 <code>~/.gemini/config/config.json</code> 吗？</strong></summary>

绝对不会。所有插件均按官方规范干净安装到 `~/.gemini/config/plugins/<plugin-id>/`（或 `<project>/.agents/plugins/<plugin-id>/`），由 Antigravity 自动发现并启用，并在本地 LS 在线时发送只读热刷新。

</details>

<details>
<summary><strong>4. 我还可以只单独安装或使用某一个子插件仓库吗？</strong></summary>

完全可以。矩阵中的四个子插件（`agy-memory-harness`、`agy-context-monitor`、`agy-cua-desktop`、`agy-github`）各自独立建仓、独立测试与发版，互不强耦合；总仓仅负责提供统一注册表、批量部署与协同指南。

</details>

---

## Star 支持与社区治理

如果 **`antigravity-plugins`** 1 + 4 套件帮你在 Google Antigravity 中省下了大量配置、排查与上下文调优时间，欢迎在 [GitHub](https://github.com/antigravity-plugins/antigravity-plugins) 点一颗 ⭐ **Star** 支持我们持续打磨！

<a href="https://www.star-history.com/#antigravity-plugins/antigravity-plugins&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=antigravity-plugins/antigravity-plugins&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=antigravity-plugins/antigravity-plugins&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=antigravity-plugins/antigravity-plugins&type=Date" />
  </picture>
</a>

- [参与贡献指南](CONTRIBUTING.md)
- [安全策略](SECURITY.md)
- [行为准则](CODE_OF_CONDUCT.md)
- [更新日志](CHANGELOG.md)
- [MIT 开源协议](LICENSE)
