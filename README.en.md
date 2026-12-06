# Dennis · SRE & AI Engineering

[中文](README.md) | English

Personal website for Dennis covering **Site Reliability Engineering and AI Engineering**, built with Next.js App Router static generation (SSG) and Git-driven Markdown without any external database. Currently live at [https://denniswang-site.vercel.app](https://denniswang-site.vercel.app), ready to bind `denniswang.ai`.

## 1. Overview & Features

- **Minimal Six-Chapter Layout**: Uses charcoal dark (`#171b17`), warm paper (`#eeeee6`), and amber (`#d4ac78`) tokens across six chapters: Home, What I Do, In Practice, Open Source Daily, Field Notes, and Contact.
- **Git + Markdown Content**: Store open-source SRE digests in `content/daily/` and technical notes in `content/notes/`, and rebuild on commit or push.
- **Reading Experience & Security**:
  - Parses Markdown at build time via `unified`, `remark-gfm`, `remark-rehype` (`allowDangerousHtml: false`), and `shiki` syntax highlighting with scrollable table wrappers and task lists.
  - Generates deterministic Unicode/Chinese-friendly heading IDs and a Table of Contents (sticky side rail on desktop viewports `>= 1160px`, collapsible disclosure block on smaller screens).
  - Provides same-collection Previous / Next navigation when neighboring posts exist.
  - Automatically promotes a standalone opening image to the lead cover above `<h1>` when no explicit `cover` frontmatter field is set.

## 2. Tech Stack & Repository Structure

- **Framework & Runtime**: Next.js 16 (App Router SSG), React 19, TypeScript 5, Node.js >= 22
- **Content Pipeline**: `gray-matter`, `unified`, `remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-stringify`, `shiki`
- **Testing & Quality**: Vitest, ESLint, TypeScript (`tsc --noEmit`)

```text
content/
  daily/             Markdown entries for SRE Open Source Daily
  notes/             Markdown entries for Field Notes
public/assets/       Favicon, hero backdrop, and article images
src/
  app/               Next.js App Router pages (home, /articles/[slug], 404)
  components/        Client scroll-spy controller for homepage chapters
  data/site.ts       Profile, 4 service areas, practice cases, and placeholders
  lib/               Markdown pipeline (markdown.ts) and content loader (content.ts)
  styles/            CSS token architecture (base.css, home.css, reader.css)
tests/               Vitest suites for content validation, Markdown security, and pages
```

## 3. Authoring & Maintenance

### Writing New Posts

Create a `.md` file under `content/daily/` or `content/notes/`. By default, the filename stem becomes the URL slug (lowercase alphanumeric and hyphens only, globally unique across both collections):

```markdown
---
title: "Article Title"
date: "2026-12-06"
category: "Field Notes"
excerpt: "Optional summary; auto-extracted from body text if omitted"
cover: "/assets/example.webp"
coverAlt: "Cover description"
draft: false
---

Body supports full GFM Markdown, tables, task lists, and syntax-highlighted code blocks.
```

- `date` must be a valid calendar date in `YYYY-MM-DD` format.
- Files with `draft: true` are excluded from lists and static route generation.
- Image URLs are restricted to local `/assets/...` paths (without `..`) or `http:` / `https:` URLs.

### Updating Profile, Services & Cases

Edit `profile` (setting a valid `email` automatically renders a `mailto:` link in Contact), `services`, and `cases` (currently featuring [RiskHub](https://github.com/wjunlove123/riskhub)) in `src/data/site.ts`.

## 4. Local Development & Deployment

### Install & Run Locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3000` in your browser.

### Tests & Build Verification

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

### Deployment & Custom Domain

The site is deployed on Vercel at [https://denniswang-site.vercel.app](https://denniswang-site.vercel.app). Deploy a new production build with the Vercel CLI:

```bash
npx vercel --prod --yes
```

Once `denniswang.ai` is registered, add it under `Settings -> Domains` in the Vercel project and configure DNS records. No application code changes are required.
