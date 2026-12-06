# `denniswang.ai`（Vercel 版个人网站）设计文档

> 日期：2026-12-06  
> 仓库：`/Users/dennis/AI_project/personal_website/personal blog`  
> 上游参考：`../dennis-ops`（保持只读原样备份，不作任何修改）  
> 目标托管：Vercel（首发使用 `*.vercel.app` 免费子域名，后续可直接绑定 `denniswang.ai`）

---

## 1. 背景与目标（Intent & Why）

原有的 `dennis-ops` 项目是一套设计完成度很高的 `Dennis · SRE` 个人站，但它强绑定了 OpenAI Sites 内部运行环境（`vinext`、Cloudflare Workers / D1、`oai-authenticated-user-*` 模拟或正式登录鉴权）和一整套未实际使用的组件脚手架，无法直接部署到标准 Vercel 平台。

本次重建的目标，是在当前空仓库 `personal blog` 中打造一个**干净、轻量、可直接部署到 Vercel 并随时绑定 `denniswang.ai` 的个人网站**：

- **身份与定位升级**：从单一的 `Dennis · SRE` 升级为 **「SRE + AI 工程」**——既保留稳重克制的系统工程与可靠性底色，又自然接纳 AI 自动化、AIOps 与个人 AI 工程实践，呼应未来的 `.ai` 域名。
- **零数据库极简运维**：摆脱 Cloudflare D1 与网页端后台登录，改为 **Git + Markdown 文件驱动**，文章通过目录与 frontmatter 管理，推送即构建上线，兼顾构建期静态性能、版本历史与阅读排版质量。
- **资产与已有成果延续**：完整保留旧版视觉体系（深灰绿、暖纸色、琥珀强调、机房走廊首屏、极简横线排版）、真实案例 `RiskHub`，以及旧版 D1 中已经正式发布的《SRE 开源日报》文章与配图。

---

## 2. 目标、非目标与反目标（Goals, Non-Goals, Anti-Goals）

### Goals（本次必须达成）

1. **标准 Next.js App Router（SSG）架构**：脱离 Cloudflare / OpenAI Sites / `vinext` 绑定与冗余 UI 库，构建可零配置运行于 Vercel 免费层的标准 Next.js 项目。
2. **延续并演进视觉体系**：完整继承 `dennis-ops` 的色彩系统（`#171b17`、`#eeeee6`、`#20251f`、`#d4ac78`）、系统字体栈（`Helvetica Neue` + `PingFang SC` + `SFMono-Regular`）、机房走廊首屏、右侧章节进度刻度、原声 `<details>` 交互及下探至 `320px` 的响应式布局。
3. **首页六章升级为 SRE + AI 工程**：
   - 第 02 章「我能做什么」在原有 3 项（故障排查、运维自动化、稳定性提升）之外新增第 04 项 **「AI 工程与智能运维」**。
   - 第 03 章「实践」保留真实项目 **RiskHub**。
   - 第 04 章「SRE 开源日报」与第 05 章「技术笔记」改为构建期直出（服务端读取 Markdown，消除客户端二次请求与加载闪烁）。
   - 第 06 章「联系」补充公开的 GitHub 地址（`https://github.com/wjunlove123`），邮箱留空配置化以便日后随时填入。
4. **Git + Markdown 内容系统与升级版阅读体验**：
   - 使用 `content/daily/` 和 `content/notes/` 管理两类栏目内容。
   - 统一为日报与技术笔记提供完整 GFM Markdown 渲染：构建期 `shiki` 代码高亮（贴合深色工程气质、零前端高亮 JS）、表格横向滚动容器、有序/无序/任务列表、引用、行内代码、安全链接与插图。
   - 支持中文友好的 `h2/h3` 标题锚点与**文章目录（TOC）**（桌面端侧栏吸顶，窄屏可折叠），以及**同栏目内上一篇 / 下一篇**导航。
5. **完整内容迁移**：将 `../dennis-ops` 本地 D1 中已发布的 1 篇文章（《从告警到根因：一条完整链路上的 8 个开源 SRE 工具》）连同 3 张 `.webp` 配图、`favicon.svg` 与 `server-corridor.png` 迁入新项目。
6. **测试、构建与线上交付**：完善自动化单元测试与集成检查，通过本地构建与 `ego-browser` 桌面/移动端实测后，推送至 `wjunlove123` 下新建的公开 GitHub 仓库（暂定 `denniswang-site`），并通过 `npx vercel` 完成首次线上部署。

### Non-Goals（本次明确不做）

- 暂不购买、注册或绑定 `denniswang.ai` 域名及配置 DNS。
- 不保留 `/admin` 管理后台、在线编辑表单、Cloudflare D1 / Neon Postgres 数据库、登录鉴权体系。
- 本次不新增独立归档列表页（`/daily`、`/notes`）、站内搜索、RSS（`/feed.xml`）、`sitemap.xml`、动态 OG 图片生成、评论系统、访问统计或中英双语切换。
- 不修改 `../dennis-ops` 目录下的任何源码或数据库文件。

### Anti-Goals（需要极力避免的失败形态）

- **绝不虚构内容**：不编造虚假客户案例、虚假数据指标、未公开邮箱，也不为“整理中”或尚未存在的功能制造可点击的假入口。
- **绝不破坏极简工程气质**：不引入玻璃拟态、炫彩渐变文字、千篇一律的阴影卡片、复杂动画库或会造成首屏闪烁的第三方 Web 字体。
- **绝不引入 Markdown 安全漏洞**：禁止解析并直出原始 HTML 标签（避免 XSS），禁止未校验协议的链接与越界图片路径。
- **绝不忽略可达性**：必须保留键盘 `:focus-visible` 琥珀轮廓、语义化标签、`44px` 触控高度及 `prefers-reduced-motion` 支持。

---

## 3. 技术约束（Constraints）

- **运行与构建环境**：Node.js `>= 22`（本机为 `v24.18.0`），标准 Next.js App Router SSG，所有页面与文章页在 `next build` 阶段静态生成（`generateStaticParams` + `dynamicParams = false`），线上运行时无需任何环境变量或外部数据库。
- **域名无关性**：站内链接、静态资源路径均采用相对根路径（如 `/articles/...`、`/assets/...`），不在代码中硬编码 `*.vercel.app` 或 `denniswang.ai`（仅保留未来可扩展的集中配置位），确保将来在 Vercel 后台绑定 `denniswang.ai` 时无需改代码。
- **安全约束**：
  - `remark-rehype` 必须配置 `allowDangerousHtml: false`，丢弃/转义原始 HTML。
  - 图片 URL 仅允许站内 `/assets/...`（禁止含 `..`）或显式 `https:` / `http:`。
  - 链接 URL 仅允许 `https:`、`http:`、`mailto:`、站内根路径 `/` 与页内锚点 `#`。
  - 外链统一添加 `target="_blank"` 与 `rel="noopener noreferrer"`，站内链接与 `#锚点` 在当前窗口打开。
- **工程纪律**：每次独立改动完成后提交 Git commit；交付前必须通过全部自动化测试、类型检查、Lint、生产构建与浏览器实测。

---

## 4. 方案对比与选定（Approaches）

| 方案 | 核心技术栈 | 优点 | 权衡与放弃/选择原因 |
| :--- | :--- | :--- | :--- |
| **方案 A（已选定）** | **标准 Next.js App Router (SSG) + `unified / remark / rehype` + `shiki`** | 与 Vercel 原生零配置契合；构建期直出文章 HTML，消除旧版客户端请求闪烁；AST 管线对 GFM、中文标题 ID、TOC 提取与首图分离最稳健；未来在 `denniswang.ai` 扩展 AI 交互/API Route 时无缝兼容 | 相比纯静态框架带有少量 React 运行时，但换来了最高的可扩展性与生态一致性 |
| 方案 B | Astro + Content Collections + 内置 Shiki | 前端 JS 体积最小，纯博客写作很轻 | 若后续要在 `denniswang.ai` 增加交互式 AI 小工具或服务端接口，技术栈扩展不如 Next.js 顺畅 |
| 方案 C | Next.js + `marked` / `highlight.js` 字符串拼接 | 依赖数量较少 | 中文锚点去重、TOC 抽离、首图提取与安全清洗均需手写大量正则补丁，长期可维护性较差 |

---

## 5. 系统、内容与界面设计（Architecture, Content & UX）

### 5.1 目录结构设计

```text
personal blog/
├── content/
│   ├── daily/
│   │   └── 2026-11-01-sre-alert-to-root-cause.md   # 迁入的旧版日报
│   └── notes/                                       # 技术笔记目录（初始可为空）
├── public/
│   └── assets/
│       ├── favicon.svg
│       ├── server-corridor.png
│       └── sre-daily/
│           ├── 2026-11-01-cover.webp
│           ├── 2026-11-01-alert-to-root-cause.webp
│           └── 2026-11-01-chaos.webp
├── src/
│   ├── app/
│   │   ├── layout.tsx                               # 全局 HTML 元信息与字体/theme-color
│   │   ├── page.tsx                                 # 六章首页（Server Component 读取内容与资料）
│   │   ├── articles/
│   │   │   └── [slug]/
│   │   │       └── page.tsx                         # 文章阅读页（SSG + metadata + TOC + 上下篇）
│   │   └── not-found.tsx                            # 温暖极简的 404 页面
│   ├── components/
│   │   └── HomeScrollController.tsx                 # 首页滚动章节点亮、浅深底色切换与首屏微视差
│   ├── data/
│   │   └── site.ts                                  # 个人资料、4 项能力方向、RiskHub 案例、占位分类
│   ├── lib/
│   │   ├── content.ts                               # 扫描/解析/校验 Markdown、排序、提取摘要与上下篇
│   │   └── markdown.ts                              # unified/remark/rehype + shiki + TOC + 安全过滤
│   └── styles/
│       ├── home.css                                 # 首页样式（源自 dennis-ops/public/styles.css 精修）
│       └── reader.css                               # 阅读页与 Markdown/代码块/TOC 样式
├── tests/
│   ├── content.test.ts                              # 内容加载、frontmatter、排序、上下篇、真实迁移校验
│   └── markdown.test.ts                             # GFM、Shiki、中文 TOC、首图提取、XSS 与链接安全校验
├── docs/superpowers/specs/
│   └── 2026-12-06-denniswang-ai-site-design.md
├── next.config.ts
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

### 5.2 文章 Frontmatter 规范与 Slug 规则

- **文件归属**：
  - `content/daily/*.md` 对应首页第 04 章「SRE 开源日报」。
  - `content/notes/*.md` 对应首页第 05 章「技术笔记」。
- **Frontmatter 字段（`gray-matter` 解析，构建期严格校验）**：
  - `title`（必填，非空字符串，最大 160 字）
  - `date`（必填，`YYYY-MM-DD` 合法日期字符串）
  - `category`（选填；`daily` 默认 `'SRE 开源日报'`，`notes` 默认 `'技术笔记'`）
  - `excerpt`（选填；缺省时由正文去除 Markdown 语法后截取约 140 字生成）
  - `cover` / `coverAlt`（选填；若未显式声明 `cover`，且正文第一段为独立成段的 Markdown 图片 `![alt](url)`，则自动将该图片抽离渲染到文章标题上方作为题图，与旧版 `dennis-ops` 阅读页视觉习惯保持一致）
  - `draft`（选填，布尔值；`true` 时构建与列表均完全跳过，不生成路由）
  - `slug`（选填；默认取文件名去掉 `.md` 后缀，须满足 `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`）
- **设计师默认决策（Designer Calls）**：
  - **可读 Slug 替代旧版 UUID**：旧版 D1 中文章 URL 为 `/articles/<uuid>`，因旧站曾受限于私有登录鉴权、尚未对外公开传播，新版直接采用文件名 Slug（如 `/articles/2026-11-01-sre-alert-to-root-cause`），更适合 `denniswang.ai` 公开分享与 SEO。
  - **跨栏目全局 Slug 唯一**：由于共享 `/articles/[slug]` 路由，若 `daily` 与 `notes` 存在重复 `slug`，构建期直接抛出明确错误，防止静态路由静默覆盖。
- **排序与上下篇规则**：
  - 按 `date` 降序排列，同日期按 `slug` 降序作为稳定 tie-break。
  - 阅读页底部的「上一篇（较新）/ 下一篇（较旧）」仅在同一栏目内（日报内部或笔记内部）关联；缺省某一方向时只渲染存在的一侧，不造禁用态假按钮。

### 5.3 首页六章设计（SRE + AI 工程）

首页延续 `dennis-ops` 的单页六章流与右侧章节指示器，所有内容均在构建期直出 HTML：

- **顶部固定导航（`.site-header`）**：左侧品牌 `d. Dennis`，中间副标 `SRE & AI ENGINEERING`，右侧 `聊聊合作 ↗` 锚点指向 `#contact`（移除原版 `管理文章` 入口）。
- **01 / SYSTEMS & AI（`#home`，深色全屏首屏）**：
  - 保留 `public/assets/server-corridor.png` 机房走廊背景与微视差滚动效果（`prefers-reduced-motion` 下关闭）。
  - Eyebrow：`+ 系统与智能背后，总有人在。`
  - H1：`DENNIS.`（琥珀色句点）
  - Baseline 主陈述：`让系统从容运行，让 AI 真正落地。`（副标：`SRE / AI ENGINEERING / AUTOMATION`）
  - 底部提示：`向下探索 ↓` | `故障排查 · 运维自动化 · 稳定性提升 · AI 工程`
- **02 / WHAT I DO（`#services`，暖纸浅色）**：
  - 标题：`把复杂的问题，处理清楚。`
  - 副文：`专注 SRE 与 AI 工程。关注故障背后的原因，也关注如何用自动化与 AI 让系统更从容。`
  - 右侧 4 个原生 `<details>` 折叠条目：
    - `01` **故障排查**（`Incident response`）— 沿用旧版
    - `02` **运维自动化**（`Automation`）— 沿用旧版
    - `03` **稳定性提升**（`Reliability engineering`）— 沿用旧版
    - `04` **AI 工程与智能运维**（`AI engineering & AIOps`）— 新增：围绕告警分诊、日志上下文聚合、Agent 工作流与工具编排，把 AI 能力可靠地嵌入真实工程与运维链路，保留人工确认与可观测边界。
- **03 / IN PRACTICE（`#practice`，深色）**：
  - 标题：`实践，留下记录。`
  - 完整保留 `RiskHub` 案例（默认展开第一条，含问题 / 处理 / 结果三栏及 `查看 GitHub ↗` 外链）。
- **04 / OPEN SOURCE（`#opensource`，暖纸浅色）**：
  - 标题：`SRE 开源日报`（右侧移除原版“写日报”入口，保留简洁副注 `跟踪一线开源工程与 AIOps 工具演进。`）。
  - 直接在服务端渲染 `daily` 列表，首条即显示迁移后的《从告警到根因：一条完整链路上的 8 个开源 SRE 工具》。
- **05 / FIELD NOTES（`#notes`，暖纸浅色）**：
  - 标题：`技术笔记`（右侧移除“写文章”入口，保持 `写给自己，也分享给同行。`）。
  - 若 `content/notes/` 已有非草稿文章则按时间倒序渲染；当目录尚无已发布文章时，保留克制的 `整理中` 占位行（`01 排障记录`、`02 自动化手记`、`03 稳定性思考`、`04 AI 工程手记`——不可点击，避免假入口）。
- **06 / LET’S CONNECT（`#contact`，深色收束）**：
  - 大标题：`聊聊你的 系统。`（`系统。` 为琥珀强调色）
  - 联系方式区：默认渲染真实已公开的 **`GitHub ↗`**（`https://github.com/wjunlove123`）；`site.ts` 中预留 `email` 字段，只要日后填入合法邮箱即自动显示 `mailto:` 链接，留空时不展示空邮箱占位。
  - 页脚：`Dennis · SRE & AI` | `保持好奇，持续改进。` | `回到顶部 ↑`

### 5.4 阅读页与 Markdown 渲染管线（`/articles/[slug]`）

- **页面骨架**：延续暖纸底色 `#eeeee6` + 深色 `80px` 顶部导航（`d. Dennis` + `开源日报 ↗` / `技术笔记 ↗` 返回首页对应章节）。
- **文章头部**：
  - 顶部返回栏：`← 所有日报` 或 `← 所有笔记`（指向 `/#opensource` 或 `/#notes`）。
  - 置顶题图（如 `cover` 存在或正文首段为独立图片）。
  - 元信息：`{category} · {YYYY/MM/DD} · 约 {N} 分钟阅读`。
  - 主标题 `<h1>`。
  - 摘要展示规则（设计师默认决策）：仅当文章显式配置了 `excerpt` 且属于技术笔记栏目时在标题下方渲染 `.reading-excerpt` 引言块；日报保持旧版习惯不重复堆叠摘要与首段，保证阅读节奏利落。
- **Markdown 管线（`src/lib/markdown.ts`）**：
  - 解析流水线：`remark-parse` → `remark-gfm`（支持表格、删除线、任务列表、自动链接）→ 自定义安全/首图抽取插件 → `remark-rehype({ allowDangerousHtml: false })` → 生成中文/Unicode 友好的标题唯一 `id`（用于 TOC 跳转，避免重复标题冲突）→ 自定义节点安全与增强（包裹 `<table>` 为 `.table-wrap`、为代码块注入 Shiki HTML、校验所有 `href`/`src` 协议与外链属性）→ `rehype-stringify`。
  - **Shiki 语法高亮**：
    - 采用深色代码容器（主底色贴合首页暗色基调 `#1c211c`，边框 `#323930`），在构建期将代码块高亮为纯 HTML/CSS，不向浏览器下发高亮 JS。
    - 遇到未标语言或未知语言标识符时优雅降级为等宽纯文本代码块，不阻塞构建。
    - 长代码行支持水平滚动，可选展示右上角细小语言标识（如 `yaml`、`bash`、`typescript`）。
  - **目录（TOC）**：
    - 自动采集文章内所有 `h2` 与 `h3`（包含中文标题与序号，如 `一、告警来了，先分流`、`1. beenuar/AiSOC ...`）。
    - 当标题总数 `< 2` 时不渲染目录，避免无意义冗余。
    - **桌面端（`>= 1160px`）**：正文最大宽度与右侧细线目录栏并排，目录栏支持 `position: sticky` 跟随滚动，维持暖纸白描极简风格。
    - **窄屏与移动端（`< 1160px`）**：在标题下方渲染原生 `<details>` 折叠目录块（「文章目录」），默认折叠以免推远正文首屏。
- **同栏目上下篇导航**：文章末尾以极简横线分隔展示「上一篇（较新）」与「下一篇（较旧）」，仅在同一栏目内流转。

### 5.5 迁移清单（从 `../dennis-ops` 读取，只读不写）

1. **静态资产复制**：
   - `../dennis-ops/public/assets/favicon.svg` → `public/assets/favicon.svg`
   - `../dennis-ops/public/assets/server-corridor.png` → `public/assets/server-corridor.png`
   - `../dennis-ops/public/assets/sre-daily/*.webp`（3 张图）→ `public/assets/sre-daily/`
2. **文章数据导出**：
   - 从 `../dennis-ops/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/faaf2b0445ab934c3aac48ddf0cdfade8f9bac050be98993748742cdd2cb05fb.sqlite` 读取已发布文章 `id = 'e680a2c0-2300-4080-9f94-6b35a50c3f5a'`（忽略未发布的本地测试草稿 `df49e0c8-48f6-438b-86bb-6a51fdb618fe`）。
   - 生成 `content/daily/2026-11-01-sre-alert-to-root-cause.md`，完整保留标题、摘要、`2026-11-01` 日期与正文全部 8 个开源项目及 3 张 `/assets/sre-daily/*.webp` 配图引用。

### 5.6 验证、GitHub 与 Vercel 交付计划

1. **自动化测试（Vitest）**：
   - `tests/content.test.ts`：覆盖 frontmatter 校验、缺失字段报错、草稿过滤、日期与 slug 稳定排序、重名 slug 报错、同栏目上下篇计算，以及对真实迁移文章及本地图片文件存在性的端到端校验。
   - `tests/markdown.test.ts`：覆盖首图自动抽离与普通插图保留、GFM 表格包裹、列表与任务列表、Shiki 已知/未知/无语言代码块渲染、中文与重名标题 TOC 生成、原生 HTML 注入消毒、非法 URL（`javascript:`、路径穿越 `../`）拦截。
2. **静态检查与浏览器实测**：
   - 运行 `npm run lint`、`npx tsc --noEmit`、`npm test`、`npm run build`。
   - 启动本地生产服务 `npm run start`，使用 `ego-browser` 实测桌面端与移动端（`375px`）首页六章交互、目录跳转、代码块渲染与图片加载，确认无控制台报错或 404 资源。
3. **GitHub 与 Vercel 发布**：
   - 检查本机敏感文件防泄漏（`.gitignore` 排除 `.next/`、`node_modules/`、`.vercel/` 等）。
   - 通过 `gh repo create denniswang-site --public --source=. --push` 推送到 `wjunlove123` 名下。
   - 运行 `npx vercel` 进行项目关联与首次线上部署（若尚未登录 Vercel 账号，通过引导登录交由用户完成授权后再验证线上 `*.vercel.app` 首页与文章页响应）。

---

## 6. 留给实现阶段决定的细节（Left to the Builder）

以下工程实现细节不影响产品形态与交互契约，由后续实现阶段自主选定最佳工程实践：

- **Shiki 具体主题名称**（例如 `github-dark-default`、`vitesse-dark` 或自定义暗灰绿主题，需保证背景协调贴近 `#1c211c` 且可读性高）。
- **阅读时间估算常量**（如中文按字数 `~300-400 字/分钟`、英文按词数折算，向上取整至少 `1 分钟`）。
- **具体 CSS 间距微调、暗色代码块边框色阶、TOC 行距微调**。
- **Vitest 配置文件写法与 `next.config.ts` 中的基础配置**（如确保生产构建无多余遥测或兼容图片标签）。
