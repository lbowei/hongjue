# 对话与上传摘要日志（Conversation & Push Log）

> **用途说明**：按**时间逆序（最新在最上方）**记录每次向 GitHub 上传（`git push`）前，对该阶段对话内容、新增背景、决策变化与下一步计划的脱敏摘要。
> **维护规则**：每次 `git push` 前必须在本文件最顶部（本说明下方）新增一条带日期的记录；严禁写入密钥、私人联系方式或商业机密报价。

---

## 2026-12-13 — 建立 GitHub 上传前自动总结 Context 与决策的工作流

- **关联变更**：新增 `docs/context/` 三份基线文档（`PROJECT_CONTEXT.md`、`DECISIONS.md`、`CONVERSATION_LOG.md`）、`AGENTS.md`、`.agents/skills/github-context-sync/`、`.agents/hooks.json` 与校验脚本（`pre-github-push.py`、`session-start.py`），并更新 `README.md` 目录说明与注册账户级备份 Skill。
- **对话摘要与新增 Context**：
  - 用户要求在项目中配置自动化机制：以后每次上传到 GitHub 时，自动把最近在项目中的对话、上下文和关键决策总结并上传到仓库，让仓库始终保有从开始至今完整的 context 与决策记录。
  - 确认了仓库现状：`lbowei/hongjue` 为 Public 仓库且已通过 GitHub Pages（`main` 分支根目录）上线至 `https://lbowei.github.io/hongjue/`。
  - 用户明确确认了三项偏好：
    1. 存放在 `main` 分支的 `docs/context/` 下，并开启 Public 仓库隐私脱敏规则；
    2. 采用**强约束**方案（`AGENTS.md` + Skill + Hook，若 push 前未更新 context 文档则自动拦截提醒，保留 `SKIP_CONTEXT_SYNC=1` 紧急跳过开关）；
    3. 文档语言以**中文为主**（代码、文件名和技术名词保留英文）。
  - 说明了跨会话隔离边界：首版基线已根据现有代码库和 Git 提交记录完整还原；若此前其他独立对话中还有未体现在代码里的背景或决策，用户可后续补充归档。
- **新增 / 变更决策**：新增 `D-005`（GitHub 上传前自动总结项目 Context 与决策的强约束机制），并补充整理了基线决策 `D-001`～`D-004`。
- **下一步计划**：
  - 后续每次功能开发、文案调整或配置更新在 `git push` 前，均按本机制自动沉淀最新对话摘要与决策；
  - 如有早期对话中尚未记录的业务背景/决策，补充进 `PROJECT_CONTEXT.md` 与 `DECISIONS.md`；
  - 推进正式海外联系信息（`SOURCING_CONFIG`）与表单 Webhook 配置。

---

## 2026-12-13 — 项目初始化与首版 B2B 展示站上线（基线还原）

- **关联变更**：提交 `b292ae0`（新增广东宏爵 B2B 牛仔展示官网全部静态源码与 20 张形象/工厂/证书图片）与 `76c8cce`（新增 `.nojekyll` 适配 GitHub Pages）。
- **对话摘要与新增 Context**：
  - 基于仓库已有提交记录还原的项目起点：完成了广东宏爵纺织服饰有限公司面向美国 B2B 买手的零依赖双语官网（默认英文，支持中文切换），涵盖产品与洗水研发实验室、新塘厂区产能与设备清单、BSCI/ISO 9001/国家高新/9 项专利展示、品牌 30 年历程以及交互式 RFQ 询盘估算与 PDF 打印能力手册。
  - 站点已通过 GitHub Pages 发布到 `https://lbowei.github.io/hongjue/`。
- **新增 / 变更决策**：`D-001`、`D-002`、`D-003`、`D-004`（基于代码与仓库配置反推整理）。
- **下一步计划**：配置对外联系邮箱 / WhatsApp / Formspree Webhook，并开始针对美国买手场景迭代优化。
