# Hongjue Repository Agent Instructions (`AGENTS.md`)

本仓库（`lbowei/hongjue`）是广东宏爵纺织服饰有限公司的 B2B 官网项目。所有在本仓库工作的 Agent 必须严格遵守以下协作规范。

---

## 1. 新会话启动必读（Session Start）

在开始分析需求、修改代码或做方案建议前，请先阅读以下项目上下文文档，对齐从项目开始至今的完整背景与历史决策：

1. `docs/context/PROJECT_CONTEXT.md` — 项目全景、技术架构、线上部署状态与当前待办（Single Source of Truth）
2. `docs/context/DECISIONS.md` — 从项目启动至今累计的重要决策日志（`D-001` 起）
3. `docs/context/CONVERSATION_LOG.md` — 按时间逆序记录的历次上传与对话摘要（先看顶部最新条目）

---

## 2. 上传 GitHub 前强制同步 Context 与决策（Mandatory Pre-Push Rule）

**每次准备执行 `git push` 或创建 PR（任何上传到 GitHub 的操作）前，必须先完成以下同步流程**（详细步骤见 `.agents/skills/github-context-sync/SKILL.md`）：

1. **总结最近对话与变动**：梳理当前会话中讨论的新需求、用户偏好、关键背景、实际改动与遗留待办。
2. **更新 `docs/context/PROJECT_CONTEXT.md`**：刷新项目现状、目录/功能变化及 Open TODOs，保持该文件始终反映“从开始到现在”的最新完整全景。
3. **追加 `docs/context/DECISIONS.md`**（如有新决策或决策变更）：
   - 按 `D-XXX` 递增编号追加；
   - **禁止删除历史决策**；若推翻旧决策，将旧条目状态改为 `Superseded by D-XXX` 并新增新条目。
4. **在 `docs/context/CONVERSATION_LOG.md` 最顶部新增本次上传摘要**：包含日期、主题、关联变更、对话摘要与新增 Context、新增/变更决策编号、下一步计划。
5. **执行隐私脱敏与脚本校验**：运行 `python3 .agents/hooks/pre-github-push.py --check` 确认无敏感信息泄露，并将 `docs/context/` 的改动提交到 Git 后再执行 `git push`。

> 本仓库已配置 Antigravity `PreToolUse` Hook（`.agents/hooks.json` -> `.agents/hooks/pre-github-push.py`）。若本次待推送的提交未更新 `docs/context/CONVERSATION_LOG.md` 或存在未提交的 context 改动，`git push` 会被自动拦截。仅当用户明确要求紧急跳过时，才可使用 `SKIP_CONTEXT_SYNC=1 git push`。

---

## 3. Public 仓库隐私脱敏红线（Privacy Policy）

`lbowei/hongjue` 为 **Public** 仓库，且 GitHub Pages 直接发布 `main` 分支（并带有 `.nojekyll`）。**写入 `docs/context/` 的所有内容均对互联网公开可读，严禁写入**：

- 任何 API Key、Access Token、Webhook 密钥、密码或其他凭据；
- 未计划对外公开的个人手机号、私人微信号、个人邮箱或个人身份信息；
- 内部商业底价、成本/利润率、客户保密报价或未公开合同细节；
- 用户明确说明仅限内部讨论、不可公开的敏感信息。

遇到涉及上述内容的讨论，只记录脱敏后的业务结论或技术决策（例如“已确定接入表单 Webhook”而非真实私密配置）。

---

## 4. 文档语言规范

- `docs/context/` 与仓库协作文档默认使用**中文为主**，代码、文件路径、命令与技术名词保留英文。
- 面向北美买手的官网页面内容（`index.html`、`js/i18n.js`）继续保持默认美式英文（`EN`）+ 中文（`zh`）双语一致。
