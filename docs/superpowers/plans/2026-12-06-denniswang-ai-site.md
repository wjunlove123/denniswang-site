# denniswang.ai (Vercel Edition) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Dennis's personal website in `/Users/dennis/AI_project/personal_website/personal blog` as a clean Next.js App Router SSG site upgraded to「SRE + AI 工程」, powered by Git + Markdown with full GFM/Shiki/TOC/prev-next reading experience, migrated assets and SRE daily article from `../dennis-ops`, hosted on GitHub (`wjunlove123/denniswang-site`) and deployed to Vercel.

**Architecture:** Standard Next.js 16 App Router static site (`generateStaticParams`, `dynamicParams = false`), zero database or runtime env vars, `gray-matter` + `unified`/`remark-parse`/`remark-gfm`/`remark-rehype` (`allowDangerousHtml: false`) + `shiki` build-time syntax highlighting, pure CSS design tokens inherited from `../dennis-ops`, and a tiny client scroll-spy component.

**Tech Stack:** Next.js 16, React 19, TypeScript 5, `gray-matter`, `unified`, `remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-stringify`, `unist-util-visit`, `hast-util-to-string`, `shiki`, Vitest, ESLint, GitHub CLI (`gh`), Vercel CLI (`npx vercel`).

**Spec:** `docs/superpowers/specs/2026-12-06-denniswang-ai-site-design.md`

## Global Constraints

- Node.js `>= 22`（本机为 `v24.18.0`）；Vercel 免费层运行零数据库、零鉴权、零运行时环境变量。
- `../dennis-ops` 保持严格只读，不修改其源码、资产或本地 SQLite 数据库。
- 严格保留设计视觉与交互约束：配色 `#171b17` / `#eeeee6` / `#20251f` / `#eeeee7` / `#a6afa1` / `#d4ac78` / `#cbd0c3`、系统字体栈（`Helvetica Neue`、`PingFang SC`、`SFMono-Regular`）、`3px` 圆角、`>= 44px` 触控高度、`2px` 琥珀 `:focus-visible`、`prefers-reduced-motion`、响应式下探至 `320px`。
- 所有站内路径采用域名无关的相对根路径（`/assets/...`、`/articles/...`），不硬编码 `*.vercel.app` 或 `denniswang.ai`。
- Markdown 严格安全：`remark-rehype({ allowDangerousHtml: false })`；图片仅允许 `/assets/...`（禁止 `..`）或 `http:`/`https:`；链接仅允许 `http:`/`https:`/`mailto:`、`/`、`#`；外链统一附加 `target="_blank" rel="noopener noreferrer"`。
- 绝不虚构内容或假入口，不做 `/admin`、数据库、RSS、站内搜索、独立归档页或双语界面。
- 每个独立任务完成后创建 Git commit；交付前必须通过全部 Vitest 测试、`tsc --noEmit`、`eslint`、`next build` 与 `ego-browser` 桌面/移动端实测。

## Review Focus

1. **`content/notes/` 空目录或含非 `.md` 文件（如 `.gitkeep`）**：必须稳定返回空数组 `[]`，不触发 `ENOENT` 或解析报错（由 **Task 3** 测试覆盖）。
2. **YAML 未加引号的日期与非法日历日期**：`gray-matter` 会将未加引号的 `date: 2026-11-01` 解析为 `Date` 对象，而 `"2026-02-30"` 在 JS `Date` 中会静默进位——需同时支持合法 `Date` 实例与 `YYYY-MM-DD` 字符串，并严格拒绝不存在的日历日期（由 **Task 3** 测试覆盖）。
3. **重复中文/Unicode 标题与纯符号/Emoji 标题**：例如出现两个 `## 总结` 或仅含表情符号的标题时，必须生成确定、无碰撞、非空的 HTML `id` 与一一对应的 TOC 锚点（由 **Task 2** 测试覆盖）。
4. **恶意原生 HTML 与危险协议链接/图片**：Markdown 中的 `<script>`、`<img onerror=...>`、`[xss](javascript:alert(1))`、`![leak](/assets/../secret.png)` 与 `data:text/html` 必须被安全剥离或拦截且不抛异常（由 **Task 2** 测试覆盖）。
5. **显式 `cover` 与正文首图共存，以及单篇文章栏目的上下篇边界**：未配置 `cover` 时抽离正文首段独立图片置顶；显式配置不同 `cover` 时绝不误删正文首图或渲染重复题图；单篇文章栏目中 `prev` 与 `next` 均应为 `null` 且页面不渲染空占位（由 **Task 2、Task 3、Task 5** 测试覆盖）。

---

## File Structure Map

- `package.json`, `.gitignore`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts` — 项目脚手架与构建/测试配置。
- `public/assets/**` — 从 `../dennis-ops/public/assets/` 只读复制的静态图标、走廊首屏图与 3 张日报配图。
- `content/daily/2026-11-01-sre-alert-to-root-cause.md`, `content/notes/.gitkeep` — 迁出的已发布日报（Markdown + frontmatter）与笔记内容目录。
- `src/data/site.ts` — 站点公开配置、个人资料、4 项服务、RiskHub 案例、章节导航与占位列表。
- `src/lib/markdown.ts` — `unified / remark / rehype + shiki` Markdown 管线、安全 URL 过滤、中文友好 TOC 提取、首图分离与阅读时间估算。
- `src/lib/content.ts` — 扫描 `content/{daily,notes}`、frontmatter 校验、草稿过滤、排序、全局 Slug 冲突检测、摘要降级与同栏目上下篇关联。
- `src/styles/base.css`, `src/styles/home.css`, `src/styles/reader.css` — 样式基座、首页六章样式与阅读页（含代码块、表格、侧边/折叠 TOC）样式。
- `src/components/HomeScrollController.tsx` — 首页滚动高亮章节刻度、导航栏浅深切换与首屏视差控制器。
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/articles/[slug]/page.tsx`, `src/app/not-found.tsx` — Next.js App Router 全局布局、六章首页、SSG 阅读页与 404 页面。
- `tests/{scaffold.test.ts,markdown.test.ts,content.test.ts,home.test.tsx,reader.test.tsx}` — 全覆盖单元测试与服务端渲染组件校验。

---

### Task 1: Project Scaffold, Static Assets, Site Data & Migrated Daily Article

**Files:**
- Create: `.gitignore`, `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`
- Create: `src/data/site.ts`
- Create: `public/assets/favicon.svg`, `public/assets/server-corridor.png`, `public/assets/sre-daily/2026-11-01-cover.webp`, `public/assets/sre-daily/2026-11-01-alert-to-root-cause.webp`, `public/assets/sre-daily/2026-11-01-chaos.webp`
- Create: `content/daily/2026-11-01-sre-alert-to-root-cause.md`, `content/notes/.gitkeep`
- Test: `tests/scaffold.test.ts`

**Interfaces:**
- Produces (`src/data/site.ts`):
  - `ServiceItem`, `CaseItem`, `ContactLink`, `NotePlaceholder`, `ChapterNavItem`
  - `siteMeta`: `{ title: string; description: string; headerBrand: string; headerRole: string; heroTitle: string; heroEyebrow: string; heroStatement: string; heroRole: string; heroCoordinate: string; heroFooterTopics: string[]; footerNote: string; footerRole: string }`
  - `profile`: `{ name: string; email: string; links: ContactLink[] }`（含 `{ label: 'GitHub', url: 'https://github.com/wjunlove123' }`，`email: ''`）
  - `chapters`: 6 个章节（`#home` 首页、`#services` 我能做什么、`#practice` 实践、`#opensource` 开源日报、`#notes` 笔记、`#contact` 联系）
  - `services`: 4 项（`故障排查`、`运维自动化`、`稳定性提升`、`AI 工程与智能运维`）
  - `cases`: `[{ title: 'RiskHub', ... }]`（沿用 `../dennis-ops/public/content.mjs` 原文）
  - `notePlaceholders`: 4 项（`排障记录`、`自动化手记`、`稳定性思考`、`AI 工程手记`）

- [ ] **Step 1: Write the failing test `tests/scaffold.test.ts`**

断言：
- `profile.links` 包含 `{ label: 'GitHub', url: 'https://github.com/wjunlove123' }`，`profile.email === ''`；
- `services.length === 4` 且第 4 项 `title` 为 `'AI 工程与智能运维'`；
- `cases` 包含 `RiskHub`，`notePlaceholders` 包含 4 项；
- `public/assets/` 下 5 个资产文件与 `content/daily/2026-11-01-sre-alert-to-root-cause.md` 均存在且非空。

- [ ] **Step 2: Initialize project config, install dependencies, and run failing test**

初始化 `.gitignore`（排除 `node_modules/`、`.next/`、`out/`、`.vercel/`、`coverage/`、`*.tsbuildinfo`、`.DS_Store`）、`package.json`（含 `dev`、`build`、`start`、`lint`、`test`、`typecheck` 脚本）、`tsconfig.json`（`@/*` 指向 `./src/*`）、`next.config.ts`、`eslint.config.mjs`、`vitest.config.ts`，安装依赖（`next`、`react`、`react-dom`、`gray-matter`、`unified`、`remark-parse`、`remark-gfm`、`remark-rehype`、`rehype-stringify`、`unist-util-visit`、`hast-util-to-string`、`shiki`，以及 `typescript`、`@types/node`、`@types/react`、`@types/react-dom`、`vitest`、`@vitejs/plugin-react`、`eslint`、`eslint-config-next`）。  
Run: `npx vitest run tests/scaffold.test.ts`  
Expected: FAIL because `src/data/site.ts`, migrated assets, and `content/daily/2026-11-01-sre-alert-to-root-cause.md` do not exist yet.

- [ ] **Step 3: Copy static assets, export migrated article from `../dennis-ops`, and create `src/data/site.ts`**

- 从 `../dennis-ops/public/assets/` 只读复制 `favicon.svg`、`server-corridor.png`、`sre-daily/*.webp` 至 `public/assets/`。
- 从 `../dennis-ops/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/faaf2b0445ab934c3aac48ddf0cdfade8f9bac050be98993748742cdd2cb05fb.sqlite` 读取 `published_at IS NOT NULL` 的记录（`id = 'e680a2c0-2300-4080-9f94-6b35a50c3f5a'`，忽略本地测试草稿），写入 `content/daily/2026-11-01-sre-alert-to-root-cause.md`（frontmatter 含 `title`、`date: "2026-11-01"`、`category: "SRE 开源日报"`、`excerpt`），保留完整正文与 3 张 `/assets/sre-daily/*.webp` 图片引用；同时创建 `content/notes/.gitkeep`。
- 编写 `src/data/site.ts` 导出上述接口与真实内容数据。

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/scaffold.test.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json next.config.ts eslint.config.mjs vitest.config.ts src/data/site.ts public/assets content/ tests/scaffold.test.ts
git commit -m "feat: scaffold Next.js site, migrate assets and SRE daily article"
```

---

### Task 2: Markdown Rendering Pipeline (`src/lib/markdown.ts`)

**Files:**
- Create: `src/lib/markdown.ts`
- Test: `tests/markdown.test.ts`

**Interfaces:**
- Produces (`src/lib/markdown.ts`):
  - `TocItem`: `{ id: string; text: string; level: 2 | 3 }`
  - `CoverImage`: `{ src: string; alt: string }`
  - `RenderedMarkdown`: `{ html: string; toc: TocItem[]; cover: CoverImage | null; plainText: string; readingMinutes: number }`
  - `sanitizeUrl(raw: string, kind: 'link' | 'image'): string | null`
  - `slugifyHeading(text: string, seen: Map<string, number>): string`
  - `estimateReadingMinutes(plainText: string): number`
  - `renderMarkdown(source: string, options?: { explicitCover?: CoverImage | null }): Promise<RenderedMarkdown>`

- [ ] **Step 1: Write the failing test `tests/markdown.test.ts`**

覆盖 Spec 与 Review Focus #3、#4、#5 的全部断言：
- **首图抽取与共存**：未传 `explicitCover` 且首段为独立图片 `![Cover](/assets/sre-daily/2026-11-01-cover.webp)` 时，返回 `cover` 且正文中不再重复出现该图；当传入不同 `explicitCover` 时，保留正文首图且使用 `explicitCover`。
- **GFM 与 Shiki 高亮**：表格包裹在 `<div class="table-wrap"><table>...</table></div>` 中；支持无序/有序列表与任务列表；带语言标识的围栏代码块（如 `ts`、`bash`）渲染出 `shiki` 高亮 `<pre` 结构并带 `data-language` 属性；未知语言（`unknownlang`）或无语言代码块安全降级且不抛错。
- **中文与重名标题 TOC**：两个 `## 总结` 与一个 `### 细节` 及纯 Emoji 标题 `## 🚀` 必须生成唯一非空 `id`（如 `总结`、`总结-2`、`细节`、`section-4`），且 `toc` 数组每项 `id` 与 HTML 中 `h2/h3[id]` 一一对应。
- **安全消毒**：原始 `<script>alert(1)</script>` 与 `<img src=x onerror=alert(1)>` 不以可执行 DOM 形式存在；`[bad](javascript:alert(1))`、`![bad](/assets/../etc/passwd)`、`![bad](data:text/html,hi)` 被过滤或转为纯文本；`https://github.com/wjunlove123` 带 `target="_blank" rel="noopener noreferrer"`，站内 `/articles/foo` 与 `#section` 不加 `target="_blank"`。
- **阅读时间**：空文本或短文本至少返回 `1` 分钟，长中文按合理字数递增。

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/markdown.test.ts`  
Expected: FAIL with module not found (`../src/lib/markdown`).

- [ ] **Step 3: Implement `src/lib/markdown.ts`**

实现说明（明确决策点）：
- 使用 `unified` + `remarkParse` + `remarkGfm` + `remarkRehype({ allowDangerousHtml: false })` + `rehypeStringify`。
- 在 remark 阶段处理首图抽离（仅当 `explicitCover` 为空且首个块节点为仅含单张合法图片的段落时抽离并移除该节点），并做安全图片降级（对不合法图片节点保留其替代文本提示或降级为文本）。
- 使用 `shiki` 单例 `createHighlighter`（按需加载常用语言：`bash`、`shell`、`yaml`、`json`、`typescript`、`javascript`、`python`、`go`、`sql`、`dockerfile`、`markdown`、`diff`、`toml`、`nginx`，未知语言降级为 `'text'`，采用暗灰绿适配主题如 `github-dark-default` 或定制深色前景）。
- 在 rehype 阶段遍历元素：为 `h2`/`h3` 计算 `slugifyHeading`（Unicode 字母/数字/中文保留、空白转 `-`，空串回退 `section`，`seen` 计数去重）；为 `table` 包裹 `.table-wrap`；为 `a`/`img` 校验 `sanitizeUrl` 并设置外链属性。

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/markdown.test.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/markdown.ts tests/markdown.test.ts
git commit -m "feat: add unified + shiki Markdown rendering pipeline with TOC and sanitization"
```

---

### Task 3: Content Loader & Collection Index (`src/lib/content.ts`)

**Files:**
- Create: `src/lib/content.ts`
- Test: `tests/content.test.ts`

**Interfaces:**
- Consumes (`src/lib/markdown.ts`): `renderMarkdown`, `CoverImage`, `TocItem`, `sanitizeUrl`
- Produces (`src/lib/content.ts`):
  - `Collection = 'daily' | 'notes'`
  - `ArticleNavRef`: `{ slug: string; title: string; date: string; collection: Collection }`
  - `ArticleSummary`: `{ slug: string; collection: Collection; title: string; date: string; category: string; excerpt: string; cover: CoverImage | null; readingMinutes: number }`
  - `ArticleDetail`: `ArticleSummary & { html: string; toc: TocItem[]; prev: ArticleNavRef | null; next: ArticleNavRef | null }`
  - `getAllArticles(contentRoot?: string): Promise<{ daily: ArticleSummary[]; notes: ArticleSummary[]; all: ArticleSummary[] }>`
  - `getArticleBySlug(slug: string, contentRoot?: string): Promise<ArticleDetail | null>`

- [ ] **Step 1: Write the failing test `tests/content.test.ts`**

覆盖 Spec 与 Review Focus #1、#2、#5 的断言：
- **空目录与非 `.md` 文件**：在临时测试目录中仅在 `notes/` 放 `.gitkeep`，`getAllArticles(tmpRoot)` 返回 `notes: []` 不报错；
- **日期校验**：接受未加引号的 YAML `date: 2026-11-01`（`Date` 对象）与字符串 `'2026-11-01'`，对 `'2026-02-30'` 或缺失 `date`/`title` 抛出清晰错误；
- **Slug 与冲突校验**：默认取文件名去 `.md`，可由合法 `slug` 覆盖，非法字符（如大写/空格）报错；若 `daily` 与 `notes` 存在同名 `slug` 抛错；
- **草稿、排序、摘要与上下篇**：`draft: true` 不进入 `all` 且 `getArticleBySlug` 返回 `null`；按 `date` 降序 + `slug` 降序排列；缺省 `excerpt` 自动截取约 140 字纯文本；单篇文章集合 `prev === null && next === null`，多篇同栏目时仅在同栏目内关联 `prev`（较新）与 `next`（较旧）；
- **真实迁移数据冒烟校验**：读取项目真实 `content/`，确认存在 `2026-11-01-sre-alert-to-root-cause`，`cover.src === '/assets/sre-daily/2026-11-01-cover.webp'`，`toc.length === 13`（5 个 `h2` + 8 个 `h3`），且正文提及的所有 `/assets/...` 本地图片在 `public/` 下真实存在。

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/content.test.ts`  
Expected: FAIL with module not found (`../src/lib/content`).

- [ ] **Step 3: Implement `src/lib/content.ts`**

要点：
- 以 `process.cwd()` 下的 `content` 为默认 `contentRoot`，使用 `fs/promises` 读取 `daily` 与 `notes` 目录（不存在时视为空列表，仅读取 `.md` 文件）。
- `gray-matter` 解析 frontmatter 与正文；严格校验 `title`、`date`（`Date` 实例使用 UTC `YYYY-MM-DD` 格式化，字符串必须匹配 `/^\d{4}-\d{2}-\d{2}$/` 并反查 `Date.UTC` 年月日一致）、`slug`（`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`）、可选 `cover`（经 `sanitizeUrl(..., 'image')` 校验，非法路径直接抛错）。
- 调用 `renderMarkdown` 构建文章正文、TOC、题图与阅读时间；生成摘要（优先 `frontmatter.excerpt`，否则截断 `plainText` 140 字加 `…`）。
- 全局检测重复 `slug`；分别按栏目排序计算同栏目 `prev` / `next`。

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/content.test.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/content.ts tests/content.test.ts
git commit -m "feat: add frontmatter-validated Markdown content loader and migrated article tests"
```

---

### Task 4: Root Layout, 6-Chapter SRE + AI Homepage & Scroll Controller

**Files:**
- Create: `src/styles/base.css`, `src/styles/home.css`
- Create: `src/components/HomeScrollController.tsx`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx`
- Test: `tests/home.test.tsx`

**Interfaces:**
- Consumes (`src/data/site.ts`): `siteMeta`, `profile`, `chapters`, `services`, `cases`, `notePlaceholders`
- Consumes (`src/lib/content.ts`): `getAllArticles`, `ArticleSummary`
- Produces: `RootLayout`, `HomePage`, `NotFound`, `HomeScrollController`

- [ ] **Step 1: Write the failing test `tests/home.test.tsx`**

使用 `react-dom/server` 的 `renderToStaticMarkup` 测试真实 `HomePage()` 与 `NotFound()`：
- 验证首页包含 6 个章节 `#home`、`#services`、`#practice`、`#opensource`、`#notes`、`#contact`；
- 验证副标 `SRE & AI ENGINEERING`、主陈述 `让系统从容运行，让 AI 真正落地。`、4 个 `<details class="service-row">`（含 `AI 工程与智能运维`）、`RiskHub` 案例默认展开 (`open`)；
- 验证 `#opensource` 直接输出迁入日报标题与 `/articles/2026-11-01-sre-alert-to-root-cause` 链接，不含旧版客户端加载文案或 `/admin` 链接；
- 验证 `#notes` 在无笔记时渲染 4 个不可点击的 `整理中` 占位行；
- 验证 `#contact` 包含 `https://github.com/wjunlove123`；`NotFound` 包含返回首页 `/` 链接。

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/home.test.tsx`  
Expected: FAIL with missing modules (`../src/app/page`, `../src/app/not-found`).

- [ ] **Step 3: Implement CSS, `HomeScrollController`, `layout.tsx`, `page.tsx`, and `not-found.tsx`**

要点：
- `src/styles/base.css` + `src/styles/home.css`：精准继承 `../dennis-ops/public/styles.css` 的全部色彩、字体、边距、响应式断点（`1024px`、`700px`、`350px`、`prefers-reduced-motion`）与无障碍样式；移除已废弃的 `.header-manage` / `.write-article` / `.notes-error` 等旧 CMS 残留选择器；为第 04 项服务自然适配现有网格。
- `src/components/HomeScrollController.tsx`：Client Component（`'use client'`），复刻旧版 `app.js` 滚动监听逻辑（高亮点亮右侧 `.chapter-nav`、切换 `body.on-light`、切换 `.site-header.is-light` / `.scrolled`、非 `prefers-reduced-motion` 下给 `.hero-photo` 加微缩放视差），卸载时完整清理事件监听。
- `src/app/layout.tsx`：设置 `<html lang="zh-CN">`、`metadata`（站点标题/描述/SVG favicon）、`viewport` `themeColor: '#171b17'`，挂载 `base.css`。
- `src/app/page.tsx`：Server Component 调用 `getAllArticles()` 渲染六章首页，支持邮箱留空时不渲染 `mailto:`、填写合法邮箱后自动渲染；日期用 `Asia/Shanghai` `YYYY/MM/DD` 格式化。
- `src/app/not-found.tsx`：暖纸极简 404 提示页，带顶栏与返回首页链接。

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/home.test.tsx`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/styles/base.css src/styles/home.css src/components/HomeScrollController.tsx src/app/layout.tsx src/app/page.tsx src/app/not-found.tsx tests/home.test.tsx
git commit -m "feat: build 6-chapter SRE + AI homepage, scroll controller, and 404 page"
```

---

### Task 5: Unified Article Reading Page (`/articles/[slug]`), TOC & Prev/Next UI

**Files:**
- Create: `src/styles/reader.css`
- Create: `src/app/articles/[slug]/page.tsx`
- Test: `tests/reader.test.tsx`

**Interfaces:**
- Consumes (`src/lib/content.ts`): `getAllArticles`, `getArticleBySlug`, `ArticleDetail`
- Consumes (`src/data/site.ts`): `profile`, `siteMeta`
- Produces: `dynamicParams = false`, `generateStaticParams`, `generateMetadata`, `ArticlePage`

- [ ] **Step 1: Write the failing test `tests/reader.test.tsx`**

验证：
- `generateStaticParams()` 返回包含 `{ slug: '2026-11-01-sre-alert-to-root-cause' }` 的参数列表；
- `generateMetadata({ params: Promise.resolve({ slug: '2026-11-01-sre-alert-to-root-cause' }) })` 返回文章标题与摘要；
- 渲染真实日报文章：`<h1>` 上方出现 `2026-11-01-cover.webp` 题图，元信息含 `SRE 开源日报`、`2026/11/01` 与阅读时间；因属于日报不渲染 `.reading-excerpt` 块；渲染包含 13 条锚点的桌面侧栏 TOC 与移动端 `<details>` TOC；因当前日报仅有 1 篇，底部不渲染假的上一篇/下一篇按钮；
- 通过额外调用独立布局展示/组件或校验多篇同栏目夹具（可通过导出纯视图组件 `ArticleReaderView` 进行单元测试），验证：技术笔记显式 `excerpt` 时渲染 `.reading-excerpt`；标题数 `< 2` 时省略 TOC；存在上下篇时渲染同栏目 `/articles/...` 链接。

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/reader.test.tsx`  
Expected: FAIL with missing module (`../src/app/articles/[slug]/page`).

- [ ] **Step 3: Implement `src/styles/reader.css` and `src/app/articles/[slug]/page.tsx`**

要点：
- `src/styles/reader.css`：延续 `../dennis-ops/public/cms.css` 暖纸阅读调性（`#eeeee6` 底色、`80px` 深色顶栏、`760px–800px` 正文行宽、`1.9–2.0` 行高）；扩展完整排版样式：
  - 深灰绿 Shiki 代码块（`#1c211c` 背景、`#323930` 边框、语言角标、横向滚动、行内 `code` 区分样式）；
  - `.table-wrap` 表格横向滚动容器、细线表头、列表与任务列表（`- [x]`）对齐；
  - 响应式目录布局：宽屏（`>= 1160px`）正文与右侧 sticky 细线目录栏并排（`240px`），窄屏（`< 1160px`）切换为正文顶部的原生 `<details class="toc-mobile">`；
  - 文章底部同栏目上下篇横线导航（`.article-pagination`）。
- `src/app/articles/[slug]/page.tsx`：配置 `export const dynamicParams = false;`、`generateStaticParams`、`generateMetadata`；导出可测纯组件 `ArticleReaderView` 并作为页面主体渲染；文章不存在时调用 `notFound()`。

- [ ] **Step 4: Run all tests, TypeScript check, ESLint & production Next.js build**

Run:
```bash
npm test && npx tsc --noEmit && npm run lint && npm run build
```
Expected: All Vitest tests pass, `tsc --noEmit` exits 0, `eslint` exits 0 with zero errors, `next build` exits 0 and statically prerenders `/` and `/articles/2026-11-01-sre-alert-to-root-cause`.

- [ ] **Step 5: Commit**

```bash
git add src/styles/reader.css src/app/articles/\[slug\]/page.tsx tests/reader.test.tsx
git commit -m "feat: add SSG article reading page with Shiki, TOC, and prev/next navigation"
```

---

### Task 6: Local Browser Verification, Public GitHub Repo & Vercel Production Deployment

**Files:**
- Modify (only if browser verification reveals an issue, plus `.gitignore` ensuring `.vercel` is ignored)

**Interfaces:**
- Consumes: built Next.js output (`.next/`), `ego-browser`, `gh` CLI, `npx vercel`

- [ ] **Step 1: Verify built site in `ego-browser` (desktop & mobile)**

启动本地生产服务（`npx next start -p 3100`），用 `ego-browser` 检查：
- 桌面视口（`1440x900`）访问 `http://127.0.0.1:3100/`：确认无 console/pageerror/失败网络请求，所有图片 `naturalWidth > 0`，滚动到浅色区后顶栏与右侧章节刻度自动切换，展开第 04 项服务「AI 工程与智能运维」，点击进入迁入的《SRE 开源日报》。
- 阅读页核查：题图在标题上方显示，正文中 3 张 `.webp` 均加载成功，右侧 sticky TOC 可见且点击标题锚点滚动定位，不存在 `/admin`。
- 移动端视口（`375x812`）检查：无横向溢出（`document.documentElement.scrollWidth <= window.innerWidth`），阅读页展示折叠 TOC。
- 检查 `/articles/non-existent-slug` 返回 404 并显示 404 页面。
- 检查完成后**关闭本地 `next start` 进程**并清洁结束 `ego-browser` 会话（`await task.finish({ keep: [] })`）。若发现任何视觉或交互问题，先修复、补测试、重跑构建与检查并提交 commit，再进入下一步。

- [ ] **Step 2: Create public GitHub repo and push `main`**

Run:
```bash
git status
gh repo create denniswang-site --public --source=. --remote=origin --push
```
Expected: Repository `https://github.com/wjunlove123/denniswang-site` created and `main` pushed cleanly.

- [ ] **Step 3: Deploy to Vercel production via `npx vercel`**

- 先检查 `npx vercel whoami` 是否已登录；若未登录，运行交互式登录或在浏览器中打开登录授权链接并用 `ego-browser` / 手动方式交由用户完成登录（**绝不绕过认证或代填凭据**）。
- 将 `.vercel` 加入 `.gitignore`（若尚未包含并提交），执行 `npx vercel --prod --yes` 部署至线上生产环境，记录返回的 `https://*.vercel.app` 生产地址。

- [ ] **Step 4: Verify live Vercel production URL**

使用 `ego-browser` 或 HTTP 检查实测线上 `https://*.vercel.app/` 与 `https://*.vercel.app/articles/2026-11-01-sre-alert-to-root-cause` 均返回 `200`、图片完整加载、无报错，之后关闭临时浏览器页面。

- [ ] **Step 5: Final git cleanliness check**

Run: `git status && git log --oneline -n 10`  
Expected: Working tree clean (`nothing to commit, working tree clean`) and every task has its corresponding commit.
