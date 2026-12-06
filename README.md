# Dennis · SRE & AI 工程

中文 | [English](README.en.md)

> Personal website for Dennis covering Site Reliability Engineering and AI Engineering, built with Next.js App Router (SSG) and Git-driven Markdown, deployed on Vercel (`https://denniswang-site.vercel.app`).

Dennis 的个人网站源码仓库，聚焦 **SRE 与 AI 工程**，使用 Next.js App Router 静态生成与 Git + Markdown 文件驱动，无外部数据库依赖，目前已部署至 [https://denniswang-site.vercel.app](https://denniswang-site.vercel.app)，后续可直接绑定域名 `denniswang.ai`。

## 1. 站点定位与主要特性

- **六章极简结构**：保留深灰绿（`#171b17`）、暖纸底色（`#eeeee6`）与琥珀点缀（`#d4ac78`），按「首页 / 我能做什么 / 实践 / 开源日报 / 技术笔记 / 联系」组织内容。
- **Git + Markdown 驱动**：`content/daily/` 存放《SRE 开源日报》，`content/notes/` 存放《技术笔记》，提交推送即可重新构建发布。
- **阅读体验与安全约束**：
  - 使用 `unified` / `remark-gfm` / `remark-rehype`（`allowDangerousHtml: false`）+ `shiki` 在构建期完成代码高亮与表格、列表渲染；
  - 自动采集 `h2` / `h3` 生成中文友好的目录（TOC），宽屏右侧吸顶展示、窄屏可折叠；
  - 支持同栏目内上一篇 / 下一篇导航，仅渲染真实存在的前后文章；
  - 若正文首段为独立图片且未另配 `cover`，会自动抽离到文章标题上方作为题图。

## 2. 技术栈与目录结构

- **框架与构建**：Next.js 16（App Router SSG）、React 19、TypeScript 5、Node.js >= 22
- **内容与渲染**：`gray-matter`、`unified`、`remark-parse`、`remark-gfm`、`remark-rehype`、`rehype-stringify`、`shiki`
- **测试与校验**：Vitest、ESLint、TypeScript (`tsc --noEmit`)

```text
content/
  daily/             SRE 开源日报 Markdown 文章
  notes/             技术笔记 Markdown 文章
public/assets/       静态图标、首屏背景图与文章配图
src/
  app/               Next.js App Router 页面（首页、/articles/[slug]、404）
  components/        首页滚动章节与导航栏状态控制器
  data/site.ts       个人信息、4 项能力方向、实践案例与占位配置
  lib/               Markdown 渲染管线（markdown.ts）与内容加载校验（content.ts）
  styles/            纯 CSS 变量样式体系（base.css、home.css、reader.css）
tests/               内容校验、Markdown 安全渲染与页面结构测试
```

## 3. 内容维护与发布流程

### 新增文章

在 `content/daily/` 或 `content/notes/` 下新建 `.md` 文件，文件名默认作为 URL Slug（需符合小写字母、数字和连字符规范，且在两个栏目间保持全局唯一）：

```markdown
---
title: "文章标题"
date: "2026-12-06"
category: "技术笔记"
excerpt: "可选摘要；缺省时由正文自动截取"
cover: "/assets/example.webp"
coverAlt: "题图说明"
draft: false
---

正文支持完整 GFM Markdown、表格、任务列表与代码块高亮。
```

- `date` 需为合法的 `YYYY-MM-DD` 日历日期；
- `draft: true` 的文章不会出现在首页列表，也不会生成线上页面；
- 图片路径仅允许站内 `/assets/...`（禁止 `..`）或 `http:` / `https:` 链接。

### 修改资料、能力方向与案例

编辑 `src/data/site.ts` 中的 `profile`（如填入 `email` 后联系区会自动出现 `mailto:` 链接）、`services` 与 `cases`（当前包含 [RiskHub](https://github.com/wjunlove123/riskhub)），保存后运行全量验证再发布。

## 4. 本地开发与部署

### 安装依赖与启动预览

```bash
npm install
npm run dev
```

启动后在浏览器访问 `http://127.0.0.1:3000`。

### 测试与构建验证

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

### 部署与绑定自定义域名

当前站点托管在 Vercel（[https://denniswang-site.vercel.app](https://denniswang-site.vercel.app)），可使用 Vercel CLI 触发生产构建：

```bash
npx vercel --prod --yes
```

当 `denniswang.ai` 域名注册完成后，在 Vercel 项目的 `Settings -> Domains` 中添加域名并配置 DNS 记录即可直接生效，无需修改代码。
