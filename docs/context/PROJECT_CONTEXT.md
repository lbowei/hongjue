# Hongjue 项目全景上下文（Project Context）

> **用途说明**：本文档是 `lbowei/hongjue` 仓库的**单一最新事实源（Living Single Source of Truth）**，记录项目从启动至今的核心目标、架构、现状、约束与待办事项。每次向 GitHub 上传（`git push`）前必须同步更新本文档，确保任何新开启的对话都能第一时间掌握完整上下文。
>
> **最后更新**：2026-12-13
> **说明**：2026-12-13 首版基线基于仓库已有代码与 Git 提交记录（`b292ae0`、`76c8cce`）以及当日配置对话整理；如有更早独立对话中未写入代码的业务背景，可随时补充到本文档和 `DECISIONS.md`。

---

## 1. 项目定位与业务目标

- **服务主体**：广东宏爵纺织服饰有限公司（Guangdong Hongjue Textile & Apparel Co., Ltd.），始于 1995 年，生产研发总部位于中国广州增城新塘（世界牛仔之都）。
- **核心目标**：打造面向**北美 / 美国服装品牌创始人、采购总监与买手团队**的直接 B2B OEM/ODM 牛仔及梭织服装制造展示与询盘官网。
- **核心价值主张**：
  - **产能与历史背书**：30+ 年专业牛仔制造经验，200,000+ 件/月稳定产能，曾服务 Inditex、Mango、Lee、Dickies、Only、Vero Moda、UR、海澜之家、Shein 等国内外品牌。
  - **柔性快反与研发实力**：支持 300 件/款起灵活试单、48 小时至 7 天快反打样；16 人专职牛仔研发团队，每周上新 50–60 款牛仔与 30–40 款梭织新品。
  - **专利与合规背书**：BSCI（SGS 审核）、ISO 9001、国家高新技术企业（`GR202144003683`）、9 项 CNIPA 功能性面料实用新型专利（冰丝凉感、玻尿酸/胶原蛋白亲肤、三防抗污、气凝胶保暖）、合作环保洗水与 3,500 吨/日污水处理。
  - **多产地弹性**：广州新塘旗舰基地（10,000+ m² 厂房）+ 孟加拉、柬埔寨技术合资厂协同，兼顾高工艺快反与美线关税敏感大货。

---

## 2. 仓库与线上部署状态

| 项目 | 当前状态 |
| :--- | :--- |
| GitHub 仓库 | `lbowei/hongjue`（**Public**，默认分支 `main`） |
| 正式主站 | **`https://hjdenim.com`** 与 **`https://www.hjdenim.com`**（Cloudflare Registrar 域名 + Cloudflare Workers Static Assets 托管，通过 `wrangler.jsonc` 声明式绑定双域，全美 CDN + 自动 HTTPS + GitHub 推送自动构建） |
| 历史预览地址 | `https://lbowei.github.io/hongjue/`（GitHub Pages，`main` 分支根目录 `/` 发布，仍保留用于内部 `/designs/` 评审） |
| 构建与部署配置 | 无构建步骤（Zero-build），根目录包含 `wrangler.jsonc`、`.assetsignore`（过滤内部文档与草稿不发布到公网）、`.nojekyll`、`robots.txt`、`sitemap.xml` |
| 企业域名邮箱 | 暂缓配置（已完成 Google Workspace / Apple iCloud+ / Zoho Mail / Spacemail 等方案调研，待后续敲定） |

---

## 3. 技术架构与核心模块

项目采用**零依赖纯静态前端架构（HTML5 + CSS3 + Vanilla JS）**，无需 Node/打包器即可在 Cloudflare Workers Static Assets / GitHub Pages / Vercel / Netlify 直接托管。

### 目录结构
- `index.html`：语义化双语单页官网与 RFQ 询盘工作台（共 9 大内容区：Hero、品牌客户矩阵、Why Hongjue、产品线与洗水研发实验室、工厂实力与设备档案、认证与专利、品牌发展历程、4 步合作流程、RFQ 询盘与联系区），已配置 `https://hjdenim.com/` 的 `canonical`、Open Graph 及 Twitter Card 标签。
- `wrangler.jsonc` 与 `.assetsignore`：Cloudflare Workers Static Assets 静态资源部署配置，声明式绑定 `hjdenim.com` 与 `www.hjdenim.com` 自定义域，确保 `main` 分支推送自动发布官网文件，同时在公网生产站上屏蔽 `.agents/`、`docs/`、`designs/`、`AGENTS.md`、`README.md` 等内部文件。
- `robots.txt` 与 `sitemap.xml`：面向 `https://hjdenim.com/` 的搜索引擎索引配置（已屏蔽 `/designs/`、`/docs/`、`/.agents/` 等内部目录）。
- `css/fonts.css` 与 `assets/fonts/`（5 个 WOFF2，合计 ~106 KB）：自托管英文字体（Cormorant Garamond、Plus Jakarta Sans、IBM Plex Mono），彻底移除 Google Fonts 外部请求，确保中国大陆与北美均可无阻塞极速加载。
- `css/tokens.css`：HSL 配色令牌（Raw Selvedge Indigo、Cotton Ecru、Oxidized Copper、Selvedge Red）、字体系统（自托管英文 WOFF2 + 苹方/宋体/微软雅黑原生中文回退）以及 `@media print` 美标 Letter 尺寸 PDF 能力手册打印样式。
- `css/base.css`：基础排版、栅格布局、斜纹（twill）纹理表面与动效规则。
- `css/components.css`：页面交互组件、设备表格、Tab、筛选器、RFQ 表单与 Lightbox 样式。
- `js/i18n.js`：完整英/中双语词典（`window.HONGJUE_I18N`）与结构化业务数据（`window.HONGJUE_DYNAMIC`：5 类洗水/功能面料、209 台缝制设备与 22+ 制版/裁床/质检设备清单、交期与产线估算映射）。
- `js/main.js`：全部客户端交互逻辑：
  1. 双语切换引擎（默认 `EN`，支持 `?lang=zh` URL 参数与 `localStorage` 记忆）；
  2. 吸顶导航与移动端抽屉菜单；
  3. 产品品类筛选与“一键带入询盘”联动；
  4. 洗水与功能面料实验室 Tab 切换；
  5. 工厂档案 Tab（产能 / 设备清单 / 6 阶段质检）；
  6. 工厂实景照与资质证书 Lightbox 大图查看（支持键盘导航）；
  7. RFQ 实时交期/产线估算器、结构化 Sourcing Brief 生成、一键复制、`mailto:` 邮件唤起、可选 `formEndpoint` Webhook 提交、以及一键打印/保存 PDF 能力手册；
  8. `IntersectionObserver` 滚动渐显动画。
- `assets/editorial/`（5 张）与 `assets/factory/`（15 张）：形象大片、广州厂区实景、展厅、裁床/缝制/质检实拍及官方资质证书图。
- `designs/`：内部改版视觉稿评审页（`noindex`，已在 `.assetsignore` 与 `robots.txt` 中从正式域名屏蔽，仅在 GitHub Pages 保留访问）。
- `docs/context/`：项目上下文全景、决策日志与对话上传摘要（本目录，已在 `.assetsignore` 中从正式域名屏蔽）。
- `AGENTS.md` 与 `.agents/`：Agent 协作规则、GitHub Context 同步 Skill 及 Antigravity 生命周期 Hook。

---

## 4. 关键约束与红线

### Public 仓库隐私与脱敏规则（强约束）
因为 `lbowei/hongjue` 当前为 **Public** 仓库，且 GitHub Pages 直接发布 `main` 分支（并带有 `.nojekyll`），**仓库内所有文件（包括 `docs/context/`）均对互联网公开可读**。在更新任何上下文和决策文档时，**严禁写入**：
1. 任何 API Key、Token、Webhook 密钥、密码或认证凭据；
2. 未计划对外公开的个人手机号、私人微信、个人邮箱或家庭/个人隐私信息；
3. 商业机密底价、内部成本结构、利润率、未公开客户具体报价单或保密合同条款；
4. 用户在对话中明确要求仅内部讨论、不公开的敏感备注。

涉及上述信息时，应只记录**脱敏后的高层次决策结论**（例如“已配置表单 Webhook 接收询盘”，而非写入真实私密端点或内部报价数字）。

### 文档与协作约定
- **语言**：`docs/context/` 文档以**中文为主**，代码、路径、标识符及专业术语保留英文；面向美国买手的网站正文保持默认 **EN** + **中文**双语切换。
- **上传与同步节奏**：保持“**用户确认后触发上传，每次 `git push` 前自动强制同步 Context**”的模式（不擅自在每轮对话后自动 push，避免半成品直接发布至 `hjdenim.com`）；详见 [`AGENTS.md`](../../AGENTS.md) 与 [`.agents/skills/github-context-sync/SKILL.md`](../../.agents/skills/github-context-sync/SKILL.md)。

---

## 5. 当前状态与待办事项（Open TODOs）

- [ ] **开通 `@hjdenim.com` 企业域名邮箱并更新站点发信配置**：待用户最终选定邮箱服务商（主要在 Google Workspace 与升级 Apple iCloud+ 之间权衡；用户偏好 Gmail、不偏好 Microsoft 与 Zoho）后，配置 Cloudflare DNS（MX / SPF / DKIM / DMARC），并将 `js/main.js` 与 `index.html` 中暂留的 `sales@u1958.com` 切换为新域名邮箱，同时确认 WhatsApp 与 Formspree / Basin Webhook 配置。
- [ ] **首页简洁化改版（进行中，边上线边迭代）**：用户反馈现版首页“太杂乱”，与品牌合作应以简洁为主。已出两轮设计方向供选择：第一轮 A 极简奢华 / B 深靛电影感 / C 清爽商务；用户偏好**商务感**但对 C 不满意，第二轮 D 国际大厂风 / E 瑞士网格风 / F 温暖高级风。评审页面：`https://lbowei.github.io/hongjue/designs/`（`designs/` 目录，`noindex`，示意图中的数据/品牌名为 AI 生成占位，正式版须替换为真实素材与核实数据）。**等待用户选定方向**后重建首页。
- [ ] **详细内容迁移到二级页面**：设备清单、洗水实验室、RFQ 估算器从首页移除，改为二级页面（如 `/factory`），首页保留入口（用户已确认）。
- [ ] **品牌保护域名（可选）**：已确认 `hongjuedenim.com` 当前可按标准价注册，后续如需要可增购并在 Cloudflare 设置 301 重定向至 `hjdenim.com`。
- [ ] **上线前业务与体验验收**：检查美国买手视角下的文案、图片加载速度、移动端显示效果与 PDF 打印输出效果。
