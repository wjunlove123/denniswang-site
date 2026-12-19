# Dennis 个人网站「黑胶夜幕 × 云红印章」孔版油印改版设计文档

- 日期：2026-12-20
- 状态：待用户审批（审批通过后进入实施计划 `superpowers:writing-plans`）
- 关联参考：`https://www.zarazhang.com/`（双色孔版油印、衬线书刊排版、手绘插画锚点、全屏白纸分栏切换）与网易云音乐黑红配色气质
- 改动规模：整站视觉与首页交互重构（完整项目级）

---

## 1. 背景与改版目标（Intent & Why）

当前站点采用深灰绿（`#171b17`）+ 暖灰纸（`#eeeee6`）+ 琥珀点缀（`#d4ac78`）与通用无衬线字体，首屏铺满机房廊道照片。整体理性克制，但个人气息偏弱、排版像常规工程模板。

本次改版的目标是把个人网站重塑为**一本带黑胶唱片气质的独立 SRE & AI 技术出版物**：

- **视觉语言**：以网易云音乐风格的**炭黑 + 云红**为双墨基调，结合暖白档案纸与孔版油印（Risograph）颗粒肌理、衬线书刊排版、不对称有机圆角手绘毛边框，以及专属生成的双色油印插画。
- **交互体验**：落地「**方案 1：混合双轨**」：首屏一屏黑胶油印封面左列 `i` 至 `v` 罗马数字目录，点目录项弹出全屏暖白档案纸分栏并用顶部云红胶囊切换；直接向下滚动则仍能浏览重绘后的完整六章长页。
- **工程边界**：保留全部真实内容（`src/data/site.ts` 与 `content/`）、Git + Markdown 静态生成管线、SEO 直出结构与现有锚点契约。

### 目标（Goals）

1. 完成首页（首屏封面 + 六章长页）、全屏暖白档案纸分栏、`/articles/[slug]` 静态阅读页与 404 页面的全站视觉与排版重构。
2. 实现**混合双轨**交互：点击目录 `i` 至 `v` 弹出带焦点管理、键盘 `Escape` 关闭与 `#sheet/<id>` Hash 同步的全屏分栏；滚动仍可直达 02 至 06 五个章节。
3. 使用 AI 生图生成 1 幅黑胶底首屏主插画（值班台灯 × 复古示波器终端）和 5 幅白纸底板块小插画，统一存入 `public/assets/riso/`。
4. 满足 WCAG AA 对比度、键盘可访问性、`prefers-reduced-motion` 与 `320px` 至 `1600px+` 响应式表现。
5. 通过全部 Vitest 测试、`tsc --noEmit`、`eslint .`、离线安全 `next build`，并在 `1280×800` 与 `375×812` 真实渲染视口下完成截图验收。

### 非目标（Non-Goals）

- 不新增后端服务、数据库、CMS 或管理后台（`/admin`）。
- 不引入参考站的悬浮 AI 聊天浮窗。
- 不修改 Markdown Frontmatter Schema、`src/lib/content.ts`、`src/lib/markdown.ts` 的内容加载与安全规则，也不改写 `src/data/site.ts` 中的真实个人资料与文章正文。
- 不引入 Tailwind CSS、Framer Motion、styled-components 或第三方图标库，不新增 npm 依赖。

### 反目标（Anti-Goals）

- 不做成纯黑 `#000000` 配荧光红 `#ff0000` 的电竞风或赛博霓虹风。
- 不在深色背景上直接铺满 `100%` 刺眼纯白 `#ffffff` 正文。
- 不使用通用圆角阴影卡片网格、厚侧边色条（`border-left` / `border-right` > `1px`）、渐变文字（`background-clip: text`）、毛玻璃默认卡片或 `transition: all`。
- 不用内联 SVG 手绘插画代替真实生成插画位图（SVG 仅用于极简 UI 滤镜与几何符号）。
- 不对中文汉字施加负 `letter-spacing`。
- 不破坏 `/articles/[slug]` 路由、`/#opensource` 与 `/#notes` 文章返回锚点、以及无外网环境下的 `next build` 成功率。

---

## 2. 方案对比与选型（Approaches）

| 维度 | 路径 A（已选）：纯 CSS 体系 + 共享章节视图 + 客户端分栏壳 | 路径 B（未选）：Next.js 并行路由 + 拦截路由 |
| --- | --- | --- |
| 架构方式 | 将 02 至 06 五个板块抽为无状态展示组件 `src/components/SectionViews.tsx`，同时被首页 SSG 长页与客户端分栏壳 `src/components/HomeSheetShell.tsx` 复用 | 为 `/services`、`/practice`、`/opensource`、`/notes`、`/contact` 各自建立独立路由与拦截弹窗路由 |
| 与混合双轨的契合度 | 天然契合：同一份数据与 DOM 结构同时支持 `#sheet/<id>` 专注分栏与 `#services` 等锚点滚动 | 容易出现独立路径与首页锚点两套入口并存、互相冲突 |
| 既有兼容性 | 零新增依赖，完全兼容现有 `/#opensource`、/#notes 返回链接、`HomeScrollController` 与静态测试 | 需大面积改写阅读页返回导航、路由配置与测试套件 |
| 维护成本 | 低：内容结构只需改 `SectionViews.tsx` 一处 | 高：维护成本翻倍 |

**选型结论**：用户已确认采用 **路径 A**。

---

## 3. 三行视觉与交互宣言（Thesis）

- **Visual thesis**：以黑胶唱片夜幕（`#161415`）为封面、暖白档案纸（`#faf8f5`）为内页、云红油墨（`#c81d1d` / `#d92626`）作印章点睛的双色孔版印刷风独立技术刊物。
- **Content plan**：黑胶首屏封面（品牌问候 + `i` 至 `v` 目录 + 值班台灯示波器油印主插画）-> 能力清单（`services`）-> 实践记录（`practice` / RiskHub）-> SRE 开源日报（`opensource`）-> 技术笔记（`notes`）-> 联系与页脚（`contact`），并提供可随时呼出的全屏暖白分栏视图与专注长文阅读页。
- **Interaction thesis**：首屏目录项悬浮或聚焦时以云红胶囊点亮并微幅响应，点击平滑掀开暖白档案纸全屏分栏（`220ms cubic-bezier(0.16, 1, 0.3, 1)`，支持顶部胶囊切换与 `×` 旋转 90° 关闭）；所有链接悬浮变为云红波浪下划线，所有可点击控件按压下沉 `scale(0.97)`，键盘操作与 `prefers-reduced-motion` 下关闭过渡动画。

---

## 4. 完整设计规范（9-Section Design System Scaffold）

### 4.1 视觉主题与单一 CSS 策略

- **氛围定位**：温暖锐利、像深夜值班室桌上翻开的一本油印工程刊物，兼具手工纸感与克制的工程秩序。
- **单一 CSS 策略**：沿用仓库现有纯 CSS 变量 + 语义类名模块化文件（`src/styles/base.css`、`src/styles/home.css`、`src/styles/reader.css`），不混用 Tailwind 或 CSS-in-JS。

### 4.2 配色系统与语义角色（已定：A · 黑胶夜幕 × 云红印章）

所有色彩均从「黑胶炭黑 / 暖白档案纸 / 云红油墨」三元组派生，禁止引入第三种强调色：

| Token | 色值 | 语义角色与使用场景 |
| --- | --- | --- |
| `--vinyl` | `#161415` | 首屏封面底色、深色章节底色、阅读页/分栏深色顶栏、代码块背景、`<meta name="theme-color">` |
| `--vinyl-elevated` | `#1f1c1d` | 深色表面微抬升层（卡片底、悬浮态） |
| `--paper` | `#faf8f5` | 全屏分栏底色、浅色章节底色、阅读页与 404 画布 |
| `--paper-tint` | `#f3efe9` | 浅色表面辅助底（引用块衬底、表头底、行内代码底） |
| `--ink` | `#181617` | 浅色面主标题、主图标、主手绘框线 |
| `--ink-body` | `#342f30` | 浅色面正文、摘要与列表文字（对 `#faf8f5` 对比度 > 12:1） |
| `--ink-muted` | `#6c6263` | 浅色面日期、编号、说明文字（对 `#faf8f5` 对比度 > 5.5:1） |
| `--paper-fg` | `#f4f0ea` | 深色面主标题与高对比文本（避免刺眼纯 `#ffffff`） |
| `--paper-fg-muted` | `#b5aca6` | 深色面次要说明、元信息（对 `#161415` 对比度 > 7.5:1） |
| `--red` | `#c81d1d` | 浅色面云红印章主色：激活胶囊、链接下划线、徽章、重点标点（对 `#faf8f5` 对比度 > 5.8:1） |
| `--red-hero` | `#d92626` | 深色面云红高亮色：首屏目录激活胶囊、主按钮、章节进度点 |
| `--red-soft` | `#f0544f` | 深色面文字链接与弱强调文本（对 `#161415` 对比度 > 5.0:1） |
| `--wash-red` | `rgba(200, 29, 29, 0.055)` | 浅色面悬浮底色、卡片淡红铺底、引用块微暖衬底 |
| `--wash-ink` | `rgba(24, 22, 23, 0.045)` | 浅色面次级悬浮铺底 |
| `--rule-paper` | `rgba(24, 22, 23, 0.22)` | 浅色面辅助分隔线 |
| `--rule-vinyl` | `rgba(244, 240, 234, 0.16)` | 深色面辅助分隔线 |

### 4.3 排版规范（Typography）

- **字体加载方式**：在 `src/app/layout.tsx` 使用 `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400..700;1,7..72,400&family=Noto+Serif+SC:wght@400;500;700&family=Young+Serif&display=swap" />`（外加 `preconnect`），不使用会在无网络构建环境下抛错的 `next/font/google`。系统衬线回退链完整，离线或字体未就绪时仍保持清晰书刊感。
- **字体栈定义**：
  - `--font-display`: `'Young Serif', 'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif`
  - `--font-serif`: `'Literata', 'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif`
  - `--font-mono`: `'SFMono-Regular', Consolas, 'Liberation Mono', monospace`

| 层级 | 字族 | 字号 | 字重 | 行高 | 字距规则 |
| --- | --- | --- | --- | --- | --- |
| 首屏 `h1` | `--font-display` | `clamp(34px, 4.6vw, 62px)` | 400（中文依赖 Noto Serif SC 500/700） | `1.22` | 中文 `0`；`:lang(en)` `-0.02em` |
| 章节 / 分栏 `h2` | `--font-display` | `clamp(30px, 3.8vw, 52px)` | 400 / 700（中文） | `1.26` | 中文 `0`；`:lang(en)` `-0.02em` |
| 阅读页 `h1` | `--font-display` | `clamp(28px, 3.8vw, 44px)` | 400 / 700（中文） | `1.32` | 中文 `0`；`:lang(en)` `-0.02em` |
| 条目 / 卡片 `h3` | `--font-display` | `clamp(20px, 2.1vw, 26px)` | 400 / 500 | `1.35` | 中文 `0`；`:lang(en)` `-0.012em` |
| 长文正文 | `--font-serif` | `17px`（移动端 `16px`） | 400 | `1.9` | 正常，最大行宽 `70ch` |
| 界面标签 / 胶囊 | `--font-serif` | `13px`–`15px` | 600 | `1.4` | 正常 |
| 元信息 / 日期 / 序号 | `--font-mono` | `11px`–`13px` | 500 | `1.4` | `tabular-nums` |

**多语言与换行硬规则**：

- 所有英文装饰词、英文技术短语及角色副标加 `lang="en"`，允许使用微负字距；中文标题与段落严禁负 `letter-spacing`。
- 正文段落不强制断行，不做人工孤字缩字号；长 URL 或长中文标题使用 `overflow-wrap: anywhere`。

### 4.4 圆角体系、深度与孔版肌理（Radius, Depth & Risograph Craft）

- **命名圆角刻度**：
  - `--radius-pill: 999px`（目录高亮胶囊、分栏标签、分类徽章、罗马数字圆环、关闭圆形按钮）
  - `--radius-card: 16px`（内容卡片与案例框容器，外叠有机不对称伪元素框 `18px 12px 20px 10px / 12px 20px 10px 18px`）
  - `--radius-sm: 6px`（图片、代码块、聚焦环微圆角）
- **深度表达（零柔和阴影卡片）**：
  - 不使用 `box-shadow` 营造悬浮卡片层级。
  - 浅色暖白面用 `2px solid var(--ink)` 手绘毛边实线框 + `--wash-red` 极淡底色变化；深色黑胶面用 `--vinyl-elevated`（微幅提亮）+ `1.5px solid rgba(244, 240, 234, 0.22)` 或云红细框线。
- **SVG 粗糙滤镜（`#riso-rough`）**：
  - 抽取极简共享组件 `src/components/RisoFilters.tsx`（仅渲染 `<svg width="0" height="0" aria-hidden="true"><defs><filter id="riso-rough">...`：`feTurbulence baseFrequency="0.045" numOctaves="2"` + `feDisplacementMap scale="1.15"`），并分别挂载在 `HomePage`、`ArticleReaderView` 与 `NotFound` 顶层容器内（不要只挂在 `RootLayout`，因为 `tests/home.test.tsx` 会直接 `renderToStaticMarkup(<HomePage />)`，不经过 `RootLayout`）。
  - **关键约束**：`filter: url(#riso-rough)` 仅施加在装饰性 `::after` 边框层与 `.riso-rule` 水平分隔线上，绝不直接作用在包含文字的容器本身，确保字形锐利清晰。
- **纸纹与油墨颗粒（Grain）**：
  - 深色黑胶面叠 `.riso-grain-dark`（低透明度细腻白噪点径向点阵）；暖白档案纸叠 `.riso-grain-paper`（低透明度炭黑微噪点），营造孔版印刷纸面质感且无需额外大图请求。
- **引用块重写**：
  - 阅读页 `blockquote` 不使用粗 `border-left`，改用 `--paper-tint` 微暖底色 + 左上方一颗 `6px` 云红圆点标记（`::before`）+ 内边距排版区分。

### 4.5 组件与双轨交互架构

#### A. 共享隐藏 SVG 滤镜与全局顶部/品牌

- 沿用现有 `[DW]` 等宽品牌标识（`.brand-monogram` 与 `.brand-bracket`），保留 `aria-label="Dennis 首页"` 等测试与无障碍锚点，配色升级为黑胶底云红字（`--red-soft` / `--red-hero`）或暖白底云红字（`--red`）。

#### B. 首屏封面索引（`#home`，`100svh`，`min-height: 680px`，`--vinyl`）

保留现有核心文案与语义断言（兼容 `tests/home.test.tsx`）：

- **左列（约 52%）**：
  - 斜体小字问候语（`hello, i'm Dennis`，`lang="en"`）配原站 `siteMeta.heroEyebrow`（`系统与智能背后，总有人在。`）。
  - 衬线大标题 `<h1>`（两行保持原句：`让系统从容运行，` / `让 AI 真正落地。`，句号 `.hero-period` 着色为 `--red-hero`）。
  - `role` 副标（`SRE / AI ENGINEERING / AUTOMATION`）。
  - **5 项罗马数字目录列表**（`i` 我能做什么 / `ii` 实践案例 / `iii` SRE 开源日报 / `iv` 技术笔记 / `v` 聊聊合作）：每项为真实 `<button type="button">`（触发打开全屏白纸分栏），带圆形罗马数字徽章；默认或悬浮/聚焦态用 `--red-hero` 云红胶囊反转高亮。
- **右列（约 48%）**：
  - 展示 AI 生成的 `public/assets/riso/hero-desk-lamp.png`（深夜值班台灯 × 复古示波器终端 + 云红脉冲波形，纯 `#161415` 底与封面无缝融合），配微弱视差（遵循 `prefers-reduced-motion`）。
- **底部栏**：
  - 左侧：`<a href="#services">` 提示 `↓ 向下浏览完整六章`（云红箭头）。
  - 右侧：原有 4 项主题标签（`故障排查 · 运维自动化 · 稳定性提升 · AI 工程`）。

#### C. 全屏暖白档案纸分栏（`src/components/HomeSheetShell.tsx`）

由用户点击首屏 `i` 至 `v` 按钮打开，呈现 `zarazhang.com` 式翻开白纸刊物的专注体验：

- **容器语义**：`role="dialog"`、`aria-modal="true"`、`aria-labelledby="sheet-heading"`，`position: fixed; inset: 0; z-index: 40; overflow-y: auto; overscroll-behavior: contain; background: var(--paper)`。
- **顶部吸附栏（`.sheet-bar`）**：
  - 左侧：`[DW] Dennis` 按钮（点击关闭分栏回封面）。
  - 中间：5 枚横向可滚动胶囊标签（`能力` / `实践` / `日报` / `笔记` / `联系`），当前激活项为 `--red` 云红实心底 + 暖白字。
  - 右侧：`44×44px` 圆形 `×` 关闭按钮（`2px solid var(--ink)`，悬浮旋转 `90deg`）。
  - 底部一条 `.riso-rule` 毛边墨线。
- **分栏头部（`.sheet-head`）**：2 列网格（左侧大号衬线标题 `h2` + 简短引言，右侧对应板块的 `mix-blend-mode: multiply` 油印小插画 `max-width: 220px`）。
- **主体内容**：直接复用 `<SectionContent />`，传入 `variant="sheet"`（浅色暖白底），避免和下方长页的 DOM `id`（`#services` 等）冲突（标题 `id` 使用 `sheet-${sectionId}-title`）。
- **底部栏（`.sheet-foot`）**：居中 `← 返回封面` 云红波浪下划线按钮。
- **Hash 同步与无障碍规则**：
  - **关键设计**：分栏使用 `#sheet/services`、`#sheet/practice`、`#sheet/opensource`、`#sheet/notes`、`#sheet/contact` 这一组独立 Hash（通过 `window.history.replaceState` 同步，关闭时恢复为无 hash 或 `#home`）；页面加载若检测到 `#sheet/<validId>` 则自动打开对应分栏。
  - 裸锚点 `#services`、`#practice`、`#opensource`、`#notes`、`#contact` 保持浏览器原生滚动定位到六章长页，确保文章阅读页里的 `/#opensource`、/#notes 返回链接始终精准落回长页对应章节。
  - 打开分栏时锁定 `document.body.style.overflow = 'hidden'`，焦点移入关闭按钮或分栏标题；按 `Escape` 关闭并把焦点还原到触发该分栏的目录按钮。
  - 若在分栏内点击文章链接跳转到 `/articles/[slug]`，正常走 Next.js 导航。

#### D. 共享无状态板块组件（`src/components/SectionViews.tsx`）

封装 02 至 06 五个板块的纯净内容渲染，同时接受 `surface: 'paper' | 'vinyl'`（或由外层容器类名控制样式）与 `idPrefix?: string`，保障首页长页与全屏分栏零重复代码：

- **02 我能做什么（`services`）**：保持 4 项可展开 `<details>` 能力清单（`故障排查`、`运维自动化`、`稳定性提升`、`AI 工程与智能运维`），样式改为孔版油墨分隔线 + 序号圆形徽章 + 右侧 `+` 旋转展开为 `×`。
- **03 实践案例（`practice`）**：长页为深色黑胶底（`--vinyl`）突出重点，分栏内为暖白纸面（`--paper`）。`RiskHub` 默认展开，外框采用有机圆角手绘毛边框，分类标签改为云红实心胶囊，GitHub 外链配波浪下划线。
- **04 SRE 开源日报（`opensource`）**：暖白纸面文章列表，每篇一行 3 栏网格（左侧等宽 `YYYY/MM/DD` 日期 | 中间衬线大标题 + 摘要 | 右侧阅读箭头），悬浮时淡红底色铺入并带轻微圆角。
- **05 技术笔记（`notes`）**：有真实文章时同日报列表样式；无文章时保留 4 项占位条（`排障记录`、`自动化手记`、`稳定性思考`、`AI 工程手记` + `整理中` 胶囊），用虚线/毛边油墨框表达「正在印制中」。
- **06 联系与页脚（`contact`）**：长页为黑胶夜幕底（大号衬线标题 `聊聊你的系统。`，`系统。` 着色为 `--red-hero`），右侧展示联系说明与 `GitHub ↗`（及未来配置 `email` 后的 `mailto:`）波浪下划线链接；分栏内适配暖白底与深炭黑标题 + 云红点睛；页脚含品牌名、副标、`保持好奇，持续改进。` 与 `↑ 回到顶部`。

#### E. 六章长页与顶部/右侧导航

- 固定顶栏 `.site-header`：滚动时随所在章节自动在黑胶底与暖白底间切换（由 `HomeScrollController` 维护 `.is-light` 与 `.scrolled`）。在 `#home` 首屏顶部时保持透明且不遮挡左列目录。
- 右侧章节进度轨道 `.chapter-nav`：桌面端保留 01 至 06 六条细刻度 + 悬浮显示中文标签，当前章节变为云红短线与云红编号。
- 章节节奏：`01 #home`（黑胶）-> `02 #services`（暖白）-> `03 #practice`（黑胶）-> `04 #opensource`（暖白）-> `05 #notes`（暖白，顶部以 `.riso-rule` 隔开）-> `06 #contact`（黑胶）。

#### F. 文章阅读页（`/articles/[slug]`）与 404 页（`src/app/not-found.tsx`）

- 顶部保持深色黑胶栏 `.cms-header`（`[DW]` 标识 + `开源日报 ↗` / `技术笔记 ↗`），底部以 `.riso-rule` 衔接。
- 主体为暖白档案纸 `#faf8f5`：
  - 返回链接 `← 所有日报` / `← 所有笔记` 悬浮云红波浪下划线。
  - 题图外加 `1px solid rgba(24,22,23,0.12)` 内描边与 `--radius-sm` 圆角。
  - 元信息（`分类 · YYYY/MM/DD · 约 N 分钟阅读`）使用 `--font-mono` `tabular-nums`。
  - 标题 `h1` 使用 `--font-display`，正文 `.markdown-body` 使用 `--font-serif` `17px / 1.9`，最大宽 `70ch`。
  - 正文链接使用云红下划线，悬浮切换为波浪下划线。
  - 代码块 `pre.shiki` 统一换为黑胶底 `#161415` 配微细边框，保持高可读性。
  - 宽屏右侧吸顶目录（`.toc-desktop`）采用极简 `1px` 细轨与云红高亮；窄屏折叠为 `<details class="toc-mobile">`。
  - 上下篇导航保持无边框双列文本分页器。
- 404 页面同享暖白档案纸 + 黑胶顶栏，突出等宽 `404 / NOT FOUND` 与云红波浪下划线 `返回首页 ↗`。

### 4.6 专属油印插画资产规划（`public/assets/riso/`）

使用 `image-generator` 按统一的双色孔版点画（Risograph stipple print / woodblock ink）风格生成 6 张 PNG 位图，**严禁手写复杂内联 SVG 插画**：

| 文件名 | 尺寸/比例 | 底色与混合模式 | 画面题材与用途 |
| --- | --- | --- | --- |
| `public/assets/riso/hero-desk-lamp.png` | `4:3` 或 `1:1` | 纯炭黑 `#161415` 实底，融入封面 | 首屏右侧主插画：深夜工程师书桌上一盏暖白线稿复古工程台灯，灯罩向左投射出细颗粒云红点阵光束，灯下摆着一台跳动着云红脉冲心跳波形的复古 CRT 示波器终端与极简服务器剪影 |
| `public/assets/riso/spot-services.png` | `1:1` | 纯白 `#FFFFFF` 底，`mix-blend-mode: multiply` | `02 我能做什么` 分栏/章节小插画：炭黑油墨手绘工具盘与云红齿轮/流程节点连线 |
| `public/assets/riso/spot-practice.png` | `1:1` | 纯白 `#FFFFFF` 底，`mix-blend-mode: multiply` | `03 实践` 小插画：工程日志本、勾选闭环印章与云红信号灯 |
| `public/assets/riso/spot-opensource.png` | `1:1` | 纯白 `#FFFFFF` 底，`mix-blend-mode: multiply` | `04 SRE 开源日报` 小插画：折叠的复古油印早报，头版带有云红折线波形图标 |
| `public/assets/riso/spot-notes.png` | `1:1` | 纯白 `#FFFFFF` 底，`mix-blend-mode: multiply` | `05 技术笔记` 小插画：摊开的网格手账本、钢笔与一枚云红书签 |
| `public/assets/riso/spot-contact.png` | `1:1` | 纯白 `#FFFFFF` 底，`mix-blend-mode: multiply` | `06 联系` 小插画：带云红天线脉冲点的复古电台信箱 / 咖啡杯与纸飞机 |

注：原 `public/assets/server-corridor.png` **保留在磁盘上不删除**，避免破坏 `tests/scaffold.test.ts` 的既有静态资源断言；同时更新 `public/assets/favicon.svg` 为黑胶底 `#161415` + 云红 `#d92626` 印章风格 `[DW]` 图标。

**生图与兜底策略**：

- 实施阶段通过本会话内置的 `image-generator` 子代理生成全部 6 张 PNG 并保存至 `public/assets/riso/`。
- 若生成结果的边缘背景色与 `#161415` 或 `#FFFFFF` 有轻微色差，允许在本地做简单的背景色值校准或叠加柔和边缘 CSS `mask-image` 渐隐，避免画面出现硬边框方框。
- 若 `image-generator` 调用受限或失败，禁止擅自改用复杂内联 SVG 插画替代；先停下来向用户说明，待用户提供 6 张 PNG 或确认临时占位图方案后再继续。

### 4.7 动效规范（Motion）

- 严格只动画 `transform`、`opacity`、`color`、`text-decoration-color` 等轻量属性，禁止 `transition: all` 与宽高动画。
- 所有可点击元素（`a`、`button`、`summary`）按压反馈：`transform: scale(0.97)`，`120ms ease-out`。
- 所有悬浮反馈包裹在 `@media (hover: hover)` 内，防止移动端粘滞态。
- 链接悬浮态：`text-decoration-style: wavy`，配合 `text-decoration-color` 过渡。
- 分栏打开入场：`opacity: 0 -> 1`、`transform: translateY(14px) -> 0`，`220ms cubic-bezier(0.16, 1, 0.3, 1)`。
- 关闭按钮 `×`：悬浮时 `transform: rotate(90deg)`（`180ms cubic-bezier(0.16, 1, 0.3, 1)`）。
- 完整遵循 `@media (prefers-reduced-motion: reduce)` 禁用过渡与视差。

### 4.8 响应式规则（Responsive Behavior）

| 断点 | 首屏封面 | 全屏分栏 | 长页与阅读页 |
| --- | --- | --- | --- |
| `>= 1160px` | 左右 52% / 48% 舒展排版，主插画完整展开 | 居中 `max-width: 1080px`，顶部 5 胶囊单行居中 | 阅读页右侧 `240px` 吸顶目录 |
| `768px–1159px` | 左右比例调整为 55% / 45%，字号 `clamp` 自适应 | 顶部胶囊标签紧凑排布，头部双栏保持平衡 | 阅读页目录折叠为顶部 `<details>` |
| `<= 767px` | 单列纵向：问候 + 标题 + `i` 至 `v` 目录置于首屏可见区，主插画缩为紧凑装饰位或居下 | 顶部 `.sheet-bar` 支持横向滑动且隐藏滚动条，头部插画缩小或移至上方 | 单列排版，留出 `44×44px` 最小点击热区，隐藏右侧章节刻度文字 |
| `<= 375px` | 标题适度收紧确保不溢出、不截断、零横向滚动条 | 内边距 `16px`，所有按钮自然宽且不折行挤压 | 代码块与表格局部横向滚动 |

### 4.9 本项目 Do's & Don'ts

- **Do**：严格保持「黑胶 + 暖白 + 云红」三元秩序；所有毛边 SVG 滤镜只挂在伪元素装饰层；用真实语义 `<button>` 打开分栏、真实 `<a href="#...">` 滚动锚点；保持中文行高 >= `1.8`、`lang="en"` 标注英文短语。
- **Don't**：不把 `filter: url(#riso-rough)` 挂在文字父元素上；不删除 `id="home"` 至 `id="contact"` 的任何长页锚点；不在深浅两种表面共用同一个低对比红色（浅底 `#c81d1d`，深底高亮 `#d92626` / 文本链接 `#f0544f`）；不新增无必要的依赖或复杂动画状态机。

---

## 5. 测试与验证计划

1. **现有测试保留与兼容**：
   - `tests/scaffold.test.ts`：继续通过（保留 `server-corridor.png` 与 `README` 结构）。
   - `tests/content.test.ts`、`tests/markdown.test.ts`：保持零回归。
   - `tests/home.test.tsx`：校验 6 个章节 ID、品牌标识 `[DW]`、全部 4 项能力、RiskHub、Migrated 日报文章、4 项占位笔记、GitHub 外链、无 `mailto:` 及 404 页面；并补充断言首屏 `i` 至 `v` 分栏触发按钮、主插画 `/assets/riso/hero-desk-lamp.png` 与共享 `#riso-rough` 滤镜存在。
   - `tests/reader.test.tsx`：继续通过并核对封面在 `h1` 之前、目录与上一篇/下一篇逻辑一致。
2. **新增分栏交互测试（`tests/sheet.test.tsx`，沿用 `environment: 'node'`，不引入 jsdom）**：
   - 使用 `renderToStaticMarkup` 验证 `HomeSheetShell` 在默认关闭态与打开指定板块态下的语义渲染（`role="dialog"`、`aria-modal="true"`、5 枚切换胶囊、关闭按钮、`← 返回封面`、不重复长页 `id`）。
   - 验证 `parseSheetHash` / `isValidSheetId` 等纯函数只识别 `#sheet/<validId>`，不误拦截 `#opensource`、`#notes` 等原生锚点。
   - 实时交互行为（`Escape` 关闭、焦点移入与还原、`body` 滚动锁定、Hash 同步与视口切换）在第 4 项真实浏览器验收中核实。
3. **全量命令行校验**：
   - `npm test`
   - `npm run typecheck`
   - `npm run lint`
   - `npm run build`
4. **真机/浏览器视觉验收**：
   - 启动本地 `npm run start`（或 `dev`），在 `1280×800` 与 `375×812` 两个视口截图检查：首屏封面、打开后的全屏暖白分栏（含板块切换与关闭）、六章长页（浅色/深色交替与 RiskHub 卡片）、`/articles/2026-11-01-sre-alert-to-root-cause` 阅读页与 `/not-found` 404 页。
   - 核查要点：零横向滚动、无文字裁切或孤行挤压、插画边缘自然融合无硬白/硬黑方框、对比度清晰。

---

## 6. 留给实现阶段的细节与设计方默认决策

### 设计方做出的默认决策（供你审阅时快速把关）

1. **分栏 Hash 命名采用 `#sheet/<id>`**：与长页原生锚点 `#services`、`#practice`、`#opensource`、`#notes`、`#contact` 彻底解耦，确保文章阅读页里的 `/#opensource` 与 `/#notes` 返回链接依然精准滚回长页对应章节。
2. **Google Fonts 使用 `<link>` 而非 `next/font/google`**：保证离线或受限构建环境中 `next build` 不会因字体拉取失败而中断，同时用 `Noto Serif SC` + `Songti SC` 回退链确保中文字形自然。
3. **保留磁盘上的 `public/assets/server-corridor.png`**：虽然新首屏改用 `public/assets/riso/hero-desk-lamp.png`，仍保留旧图片文件以免影响既有 `tests/scaffold.test.ts` 资源断言（后续如需清理可单独提单）。
4. **全屏分栏内不重复显示长页的 `id="services"` 等锚点**：分栏内标题使用 `id="sheet-${sectionId}-title"`，避免同页重复 DOM ID 破坏无障碍与锚点跳转。
5. **移动端首屏插画放在文字与 `i` 至 `v` 目录下方（或缩小为右上装饰）**：保证手机一屏能直接看到品牌问候、标题与全部 5 个可点目录入口。
6. **`<RisoFilters />` 挂载在各页面视图内而非仅放 `RootLayout`**：适配 `vitest` 直接渲染页面组件的测试方式，并保证任何独立渲染视图都能解析 `#riso-rough` 滤镜。
7. **插画边缘色差处理与生图失败兜底**：统一由内置 `image-generator` 生成；轻微底色偏差用色值校准或 CSS `mask-image` 柔化，不可用时停下来请用户确认替代方案，不画内联 SVG 插画。

### 留给实现阶段决定的细节

- AI 生图时的具体提示词微调（只要保持纯底色 `#161415` / `#FFFFFF`、双色炭黑+云红点画孔版风格、无文字乱码即可）。
- `public/assets/riso/*.png` 最终是否压缩转成 `.webp`（如果转格式，同步更新引用路径与测试断言）。
- 六章长页内 5 张板块小插画是否全部展示，或仅在分栏头部展示主插画、长页仅展示克制缩略版（推荐在分栏头部完整展示，在长页 `section-heading` 旁以更小尺寸克制展示）。
