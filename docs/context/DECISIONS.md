# 项目决策日志（Decision Log）

> **用途说明**：按编号累计记录 `lbowei/hongjue` 从项目启动至今的所有重要产品、设计、技术、部署与协作流程决策。
> **维护原则**：只追加、不删除历史记录。若后续推翻或调整某项决策，请在原条目中将状态改为 `Superseded by D-XXX`，并新增一条新编号决策说明变更原因。所有内容需遵守 `PROJECT_CONTEXT.md` 中的 Public 仓库脱敏规则。

---

## 决策索引

| 编号 | 日期 | 决策主题 | 状态 |
| :--- | :--- | :--- | :--- |
| D-001 | 2026-12-13 | 采用零依赖纯静态 HTML/CSS/Vanilla JS 架构 | Accepted |
| D-002 | 2026-12-13 | 网站默认使用美式英语（EN）并提供中英双语切换 | Accepted |
| D-003 | 2026-12-13 | 品牌视觉定位与无后端 RFQ 询盘方案 | Accepted |
| D-004 | 2026-12-13 | 使用 GitHub Pages（`main` 分支 + `.nojekyll`）静态部署 | Accepted |
| D-005 | 2026-12-13 | 建立 GitHub 上传前自动总结项目 Context 与决策的强约束机制 | Accepted |
| D-006 | 2026-12-13 | 首页改版走“简洁为主 + 商务感”方向，详细内容迁移二级页面 | Accepted（已由 D-009 确定视觉方向） |
| D-007 | 2026-12-13 | 启用独立 `.com` 主域名 `hjdenim.com`（Cloudflare Registrar），先上线再持续迭代 | Accepted |
| D-008 | 2026-12-13 | 自托管英文字体 WOFF2 并移除 Google Fonts 外链，保障中国大陆无阻塞访问 | Accepted |
| D-009 | 2026-12-13 | 选用 G「品牌大片」，将产品、工厂与询盘详情分为三页 | Accepted |

---

## D-001: 采用零依赖纯静态 HTML/CSS/Vanilla JS 架构

- **日期**：2026-12-13（基于初始提交 `b292ae0` 基线还原）
- **状态**：Accepted
- **背景**：项目核心目标是快速上线一个面向美国 B2B 买手的高品质牛仔制造厂展示与询盘网站，不需要复杂的用户登录体系或后端数据库。
- **决策**：采用纯原生 HTML5 + CSS3（模块化 `tokens.css` / `base.css` / `components.css`）+ Vanilla JS（`i18n.js` / `main.js`），不引入前端框架或打包构建工具。
- **理由**：零构建成本、部署极简（任何静态托管 2 分钟即可上线）、页面加载快、长期维护稳定，无第三方依赖升级负担。
- **影响与关联文件**：`index.html`、`css/*`、`js/*`、`README.md`。

---

## D-002: 网站默认使用美式英语（EN）并提供中英双语切换

- **日期**：2026-12-13（基于初始提交 `b292ae0` 基线还原）
- **状态**：Accepted
- **背景**：目标客户以美国/北美服装品牌采购与买手为主，但国内团队、工厂方或中文合作方也需要浏览和演示网站。
- **决策**：页面默认加载美式英语（`EN`），支持顶部/底部一键切换 `EN / 中文`，并支持通过 `?lang=zh` 链接直达中文版与 `localStorage`（`hongjue_lang`）记住用户语言偏好。
- **理由**：确保对外发送给美国买手的默认体验原生专业，同时方便内部评审与中文场景演示。
- **影响与关联文件**：`js/i18n.js`、`js/main.js`、`index.html`。

---

## D-003: 品牌视觉定位与无后端 RFQ 询盘方案

- **日期**：2026-12-13（基于初始提交 `b292ae0` 基线还原）
- **状态**：Accepted
- **背景**：B2B 服装采购决策高度依赖“审美可信度 + 真实工厂实力透明度 + 低阻力询盘”，同时需要避免维护独立后端服务器。
- **决策**：
  1. 视觉风格定位为 **Editorial Selvedge Atelier × Industrial Precision**（原牛靛蓝 / 原棉米白 / 氧化铜 / 赤耳红），搭配工厂实景、设备清单与资质证书 Lightbox；
  2. 询盘区（RFQ Studio）在纯前端提供实时交期与产线估算器、结构化 Sourcing Brief 生成（一键复制 + `mailto:` 唤起邮件），并预留可选 `SOURCING_CONFIG.formEndpoint`（Formspree / Basin Webhook）；
  3. 内置 `@media print` 样式，支持一键打印/保存为美标 Letter 格式的 PDF 工厂能力手册。
- **理由**：无需自建后端即可完成高质量买手线索收集，且在未配置 Webhook 前也有可用兜底方案。
- **影响与关联文件**：`css/tokens.css`、`css/components.css`、`js/main.js`、`index.html`。

---

## D-004: 使用 GitHub Pages（`main` 分支 + `.nojekyll`）静态部署

- **日期**：2026-12-13（基于提交 `76c8cce` 与仓库 Pages 配置）
- **状态**：Accepted
- **背景**：需要免费、稳定、HTTPS 默认开启的线上预览与正式静态托管方案。
- **决策**：使用 `lbowei/hongjue`（Public 仓库）的 GitHub Pages，从 `main` 分支根目录 `/` 直接发布至 `https://lbowei.github.io/hongjue/`，并在根目录添加 `.nojekyll` 文件跳过 Jekyll 处理。
- **理由**：免配置 CI/CD，push 到 `main` 即自动更新上线；添加 `.nojekyll` 避免 Jekyll 对目录或静态资源的意外处理。
- **影响与关联文件**：`.nojekyll`、`README.md`、GitHub Pages 设置。

---

## D-005: 建立 GitHub 上传前自动总结项目 Context 与决策的强约束机制

- **日期**：2026-12-13
- **状态**：Accepted
- **背景**：项目会在多个独立对话周期中持续演进，用户希望每次上传到 GitHub 时，都将最近对话的上下文和决策总结并沉淀到仓库里，确保仓库内始终保有从开始至今完整的背景和决策记录。同时仓库当前为 Public 且通过 GitHub Pages 对外发布。
- **决策**：
  1. **文档结构与位置**：放在 `main` 分支的 `docs/context/` 下，拆分三份中文为主（技术名词保留英文）的文档：`PROJECT_CONTEXT.md`（当前全景）、`DECISIONS.md`（累计决策日志）、`CONVERSATION_LOG.md`（按时间逆序的每次上传对话摘要）。
  2. **Public 仓库隐私脱敏**：在规则、Skill 和校验脚本中明确禁止提交密钥/Token、私人联系方式、内部敏感报价或保密合同细节，并在 push 前自动扫描高风险凭据模式。
  3. **强约束防遗漏体系**：组合配置 `AGENTS.md`（仓库级常驻规则）+ `.agents/skills/github-context-sync/SKILL.md`（标准同步流程）+ `.agents/hooks.json`（`SessionStart` 启动加载提醒 + `PreToolUse` 拦截未更新 `docs/context/CONVERSATION_LOG.md` 的 `git push`，支持 `SKIP_CONTEXT_SYNC=1` 紧急跳过）+ Antigravity 账户级项目 Skill 备份（`hongjue-github-context-sync`）。
- **理由**：将规则与 Hook 随仓库版本化管理，确保每次新开云端/本地会话都自动生效，不依赖人工记忆；三文件分层兼顾“快速读懂现状”与“完整追溯历史决策”。
- **影响与关联文件**：`docs/context/*`、`AGENTS.md`、`.agents/hooks.json`、`.agents/hooks/*`、`.agents/skills/github-context-sync/*`。

---

## D-006: 首页改版走“简洁为主 + 商务感”方向，详细内容迁移二级页面

- **日期**：2026-12-13
- **状态**：Accepted（后续视觉选择见 D-009）
- **背景**：用户审阅首版上线站点后反馈页面“太杂乱”，认为与品牌合作应以简洁为主，现版不够吸引人；希望先看多版设计方案再选择。
- **决策**：
  1. 首页大幅精简为约 6–7 个版块（Hero 大图 → 核心数字 → 产品 → 合作品牌背书 → 资质 → 联系 CTA）；
  2. 设备清单、洗水实验室、RFQ 估算器等密集信息迁移到二级页面（如 `/factory`），首页保留入口；
  3. 视觉方向偏“商务感”。第一轮 A/B/C 中 C（清爽商务）方向对但用户不满意细节；第二轮出 D 国际大厂风 / E 瑞士网格风 / F 温暖高级风；
  4. 设计稿通过线上评审页 `designs/index.html`（`noindex`）交付，因为云端会话环境暂停时，用户无法打开会话内的图片 Artifact。
- **理由**：B2B 采购决策者时间有限，首屏需快速传达“规模 + 背书 + 可靠”；GitHub Pages 链接任何时候都可访问。
- **影响与关联文件**：`designs/*`（新增）；后续将重构 `index.html`、`css/*`、`js/*`。部分取代 `D-003` 中“首页集中展示设备档案与 RFQ 估算器”的信息架构。

---

## D-007: 启用独立 `.com` 主域名 `hjdenim.com`（Cloudflare Registrar），先上线再持续迭代

- **日期**：2026-12-13
- **状态**：Accepted
- **背景**：直接向北美服装买手与采购总监发送 `lbowei.github.io/hongjue` 链接与个人邮箱容易降低专业可信度。通过 Verisign RDAP/WHOIS 对比 `hjdenim.com` 与 `hongjuedenim.com` 等 48 个候选 `.com` 域名后，结合英语母语者口头拼写、名片/邮箱观感及站点 `HJ` Logo 一致性进行选型。
- **决策**：
  1. 选定并在 Cloudflare Registrar 购入 **`hjdenim.com`** 作为对外正式主域名（`hongjuedenim.com` 留作后续可选品牌保护重定向域名）；
  2. 采用“先上线当前版本、边改版边自动部署”的节奏，通过 **Cloudflare Workers Static Assets**（`hongjue` Worker 连接 `lbowei/hongjue` `main` 分支）将站点发布至 **`https://hjdenim.com`**（全美边缘 CDN + 免费无限静态流量 + 自动 HTTPS，后续也支持仓库转为 Private）；同时保留 GitHub Pages 用于内部 `/designs/` 评审；
  3. 同步在代码库补齐 `https://hjdenim.com/` 的 `canonical`、Open Graph / Twitter Card 标签、`robots.txt`、`sitemap.xml`，以及 `wrangler.jsonc` 和 `.assetsignore`（在生产域名 `hjdenim.com` 上彻底隐藏 `.agents/`、`docs/`、`designs/`、`AGENTS.md`、`README.md` 等内部文件）；
  4. `@hjdenim.com` 企业邮箱延后至官网上线后敲定，在此之前站点暂保留原联系邮箱避免退信。
- **理由**：`hjdenim.com` 仅 7 字母，对北美买手零拼写障碍且自带源头牛仔厂识别度；先上线官网可提前建立域名在线状态与搜索引擎收录，同时不影响 `D-006` 首页改版的持续推进。
- **影响与关联文件**：`index.html`、`js/i18n.js`、`robots.txt`、`sitemap.xml`、`wrangler.jsonc`、`.assetsignore`、`docs/context/*`。

---

## D-008: 自托管英文字体 WOFF2 并移除 Google Fonts 外链，保障中国大陆无阻塞访问

- **日期**：2026-12-13
- **状态**：Accepted
- **背景**：用户要求确保正式官网 `https://hjdenim.com` 在中国大陆无需代理也可顺畅访问。审计页面外链发现，`index.html` 头部同步加载了 `fonts.googleapis.com` 与 `fonts.gstatic.com`，在中国大陆直连环境下易超时阻塞首屏渲染。
- **决策**：
  1. 将官网使用的三款开源字体（`Cormorant Garamond`、`Plus Jakarta Sans`、`IBM Plex Mono`，SIL OFL 1.1）的拉丁子集 WOFF2（5 个文件，合计 106.4 KB）下载存放至 `assets/fonts/`，通过同域 `css/fonts.css` 加载并开启 `font-display: swap`；
  2. 中文界面不再请求远程 CJK 字体，改用 `css/tokens.css` 中的原生系统字体回退栈（`PingFang SC` / `Hiragino Sans GB` / `Microsoft YaHei` / `Songti SC` / `STSong`）；
  3. 彻底移除 `index.html` 中的 `fonts.googleapis.com` 与 `fonts.gstatic.com` 标签，使站点达到 100% 零第三方外部依赖。
- **理由**：在不改变北美买手端视觉排版的前提下，消除中国大陆访问时的白屏超时风险，并减少跨域名 TLS 握手耗时。
- **影响与关联文件**：`assets/fonts/*`、`css/fonts.css`、`css/tokens.css`、`index.html`、`docs/context/*`。

---

## D-009 选用 G「品牌大片」作为首页

- **日期** 2026-12-13
- **状态** Accepted
- **背景** 用户希望品牌买手打开首页时，能先看见产品风格和合作案例，选定第三轮 G 方案，并在查看成品后确认发布。
- **决策** 首页采用 G 版 AI 形象图和英文标题 “Your label. Our denim.”，下方展示合作品牌和三个代表品类。保留 D-008 的同域字体方案和原站工厂、资质资料。
- **理由** 延续 D-006 的精简方向。买手可在浏览款式后直接带入品类申请打样，也能按需查看工艺、设备与交期。
- **影响与关联文件** 更新 `index.html`、`css/`、`js/`、`assets/` 和 `sitemap.xml`，新增 `/collections/`、`/factory/` 和 `/contact/`。原首页的工厂、资质、洗水与联系锚点继续可用。
