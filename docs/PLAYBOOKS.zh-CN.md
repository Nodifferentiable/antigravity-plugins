# 跨插件协同实战手册（`antigravity-plugins` 1 + 4 套件）

[English](./PLAYBOOKS.md) · [返回首页](../README.zh-CN.md) · [六大工程规范](./PLUGIN_STANDARD.zh-CN.md)

以下四套端到端真实工作流展示了 **`memory-harness`**、**`context-monitor`**、**`agy-cua-desktop`** 与 **`agy-github`** 如何在 Google Antigravity 中无缝协同，在不增加空转开销的前提下覆盖「记忆 → 监控 → 桌面/浏览器 → GitHub 交付」全链路。

---

## 实战 1 · 全栈特性交付：跨天续写、成本感知与零泄密合并

**协同插件：** `memory-harness` + `context-monitor` + `agy-github`

1. **跨会话免重复解释（`memory-harness`）**：
   - `SessionStart` 自动注入不污染仓库 Git 的 `KEY.md` 架构约定、最近 `PROJECT_LOG.md` 进展与高优 `dtodo` 待办，开箱衔接上下文。
2. **实时算力与缓存守卫（`context-monitor`）**：
   - 通过 Windows 顶部栏常驻胶囊或右侧 Aux Pane 实时观察**热身之后缓存命中率**与 `1:0.1:5` 等效额度消耗；当接近可调软上限（默认 `200k` / `1M` 窗口）时，每轮零 Token 状态条主动提示 `/compact`。
3. **特性分支开发 → 沙盒 CI 排障 → 受控合并（`agy-github`）**：
   - 创建并推送 `feat/*` 分支由 Tier 0–1 `PreToolUse` 直接输出 `{"decision":"allow"}` 零打扰放行，配合 `rules/AGENTS.md` 严防误提交 `.env` 或私钥。
   - 使用基于 Node `fetch`（原生信任沙盒 `NODE_EXTRA_CA_CERTS`）的 `github_api` 排查 GitHub Actions 失败日志，绕开 Windows 沙盒 `gh.exe` `x509` 证书报错。
   - 合并 PR（`merge_pull_request`）或直推 `main` 时由 Tier 2 强制弹出原生 `force_ask` 确认卡（无视 `Turbo` 自动模式）。
4. **回合结束零消耗记账（`memory-harness`）**：
   - `Stop` 钩子以 `0` 模型 Token 将本轮进展自动写入 `PROJECT_LOG.md` 与每日日志。

---

## 实战 2 · 本机桌面与已登录浏览器采集 → 自动提 PR

**协同插件：** `agy-cua-desktop` + `agy-github` + `memory-harness`

1. **`<150 ms` 零截图读取现场上下文（`agy-cua-desktop`）**：
   - 调用 `desktop_fast_context`，直接通过 Windows COM 探测文件资源管理器当前路径、高亮选中文件、打开中的 Excel/Word/PPT 文档、剪贴板格式及带 `self`/`vault` 安全标记的窗口列表。
2. **后台无头且多模态隔离采集（`cua-operator`）**：
   - 将多步桌面或已登录网页操作委派给 `cua-operator` 子代理（`Model: "flash"`，强制 `commandExecutionPolicy: off` 防视觉提示词注入）。
   - 直接操作你**已登录态 Chrome/Edge 标签页（`browser_*`）** 或原生桌面软件（`run_script` / `run_steps` 批处理 `1..64` 步），配合 `120 ms` 物理鼠标防撞退避，你无需停止打字。
3. **安全入库并提交 PR（`agy-github`）**：
   - 密码管理器（`1Password` / `Bitwarden` / `KeePass`）与 UAC 窗口从读写两层硬禁，`agy-github` 确保提交产物不带任何令牌或敏感配置并安全发起 PR。
4. **沉淀为可复用团队技能（`memory-harness`）**：
   - 通过 `skill_manage` 或技能工坊将验证通过的操作流程一键沉淀至 `<project>/.agents/skills/`。

---

## 实战 3 · 长会话 Token 成本调优与轨迹复盘

**协同插件：** `context-monitor` + `memory-harness`

1. **第一时间捕获缓存掉坡或速率下降（`context-monitor`）**：
   - 在 Context Monitor 面板或顶栏胶囊观察到缓存命中率骤降，或 `PreInvocation`/`PostInvocation`/`Stop` 毫秒级钩子测得的 `tok/s` 明显放缓。
2. **还原第 0 行上下文快照与三泳道耗时（`memory-harness`）**：
   - 打开自动跟随当前会话的 Memory Harness 工作台，查看第 0 行**生效规则全景快照**与 `20,000` Token 规则预算进度条，定位过长规则或未关闭的多余技能。
   - 在零 `PreToolUse` 钩子延迟的 `In / Model / Tool` 三泳道中逐拍排查工具耗时，并将英文 `Thinking` 思考块一键译为中文核对逻辑。
3. **可视化瘦身与压缩（`memory-harness` + `context-monitor`）**：
   - 直接在技能工坊关闭低频规则或技能，并在阈值提示出现时运行 `/compact`。

---

## 实战 4 · 新成员入职一键装机与仓库级规范对齐

**协同插件：** `antigravity-plugins` + `memory-harness` + `agy-github` + `context-monitor` + `agy-cua-desktop`

1. **一条命令完成开发工作站或仓库级部署（`antigravity-plugins`）**：
   ```bash
   # 安装核心开发套件（记忆 + 监控 + GitHub）
   node scripts/suite.mjs install --preset core-dev --yes

   # 或直接部署到团队仓库专属目录 (.agents/plugins/)
   node scripts/suite.mjs install --project /path/to/team-repo --preset core-dev --yes
   ```
2. **统一环境验收（`suite.mjs doctor --json`）**：
   - 单条命令输出 Node `>=20`、Git、Python `>=3.10`（含 `tkinter` 检测，自动过滤 Windows Store 占位符）、`gh` CLI 与 `cua-driver` 就绪状态。
3. **对齐分支保护与项目规范（`memory-harness` + `agy-github`）**：
   - 将 `KEY.md` 核心约束一键导出到 `.agents/rules/` 与团队共享；
   - 按仓库分支策略配置 `agy-github` 护栏：
     ```bash
     node ~/.gemini/config/plugins/agy-github/scripts/install.mjs policy --protected-branches main,master,release --confirm-merge on
     ```
