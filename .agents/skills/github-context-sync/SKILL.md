---
name: github-context-sync
description: >-
  Use this skill whenever preparing to commit and push changes, create a pull
  request, or upload anything to GitHub in the lbowei/hongjue repository.
  Summarizes recent conversation context and decisions into docs/context/ with
  public-repo privacy redaction before pushing.
---

# GitHub Context & Decision Sync (`lbowei/hongjue`)

每次准备向 `lbowei/hongjue` 推送代码或上传内容到 GitHub（`git push` / `gh pr create`）前，严格按以下步骤沉淀项目上下文与决策。

## 语言与隐私要求

- **语言**：中文为主，代码、文件路径、标识符及技术名词保留英文。
- **Public 仓库脱敏（强制）**：本仓库为 Public 且部署在 GitHub Pages（`main` 分支 + `.nojekyll`）。**严禁写入**密钥/Token/密码、未公开私人手机号/微信/个人邮箱、客户保密报价或内部成本底价、以及用户声明不公开的内容。

## 执行步骤

### 1. 盘点本次变动与对话上下文

在仓库根目录执行检查，明确本次将推送的所有改动：

```bash
git status
git log origin/main..HEAD --oneline --stat 2>/dev/null || git log -n 5 --oneline
```

同时回顾当前会话（以及最近相关上下文）中的：
- 用户提出的新目标、偏好或约束；
- 做出的产品、视觉、文案、技术或部署决策（包括否决了哪些方案及原因）；
- 新增的待办事项（TODO）或已解决的旧待办。

### 2. 更新三份 Context 文档（`docs/context/`）

1. **`docs/context/PROJECT_CONTEXT.md`**（最新全景，Single Source of Truth）
   - 更新“最后更新”日期；
   - 若项目目标、页面模块、目录结构、部署方式或 Open TODOs 有变化，直接更新对应段落，确保新会话只读这一篇就能掌握项目当前全貌。
2. **`docs/context/DECISIONS.md`**（累计决策日志，只追加不删改历史）
   - 仅当本次会话产生了新的重要产品/设计/技术/部署/流程决策，或变更了旧决策时更新；
   - 在顶部“决策索引”表新增一行，并在文末按 `D-XXX` 递增编号追加完整条目（日期 / 状态 / 背景 / 决策 / 理由 / 影响与关联文件）；
   - 如推翻旧决策，将旧条目状态标记为 `Superseded by D-XXX`，保留原文以便追溯。
3. **`docs/context/CONVERSATION_LOG.md`**（每次上传必更，时间逆序）
   - 在文档顶部说明与第一条 `---` 分隔线之后、**所有历史条目之前**插入本次新记录：

```markdown
## YYYY-MM-DD — <本次上传主题>

- **关联变更**：<简述改动的文件或模块>
- **对话摘要与新增 Context**：
  - <脱敏后的讨论要点、新确认的背景信息与用户偏好>
- **新增 / 变更决策**：<如 `D-006`，若无则写“无新增核心决策”>
- **下一步计划**：
  - <后续待办事项>

---
```

### 3. 校验脱敏与完整性

将 `docs/context/` 加入暂存并提交（可与业务改动一起提交，或单独提交为 `docs(context): sync conversation context and decisions`），然后运行校验脚本：

```bash
python3 .agents/hooks/pre-github-push.py --check
```

确认输出 `PASS`（无敏感凭据匹配、无未提交的 `docs/context/` 修改、且 `docs/context/CONVERSATION_LOG.md` 已包含在本次待推送提交中）。

### 4. 推送至 GitHub

执行 `git push`（Antigravity `PreToolUse` Hook 会自动复核后放行）。

> 若用户明确要求某次紧急提交跳过同步，可使用 `SKIP_CONTEXT_SYNC=1 git push`（切勿在未经用户同意时擅自使用该跳过开关）。
