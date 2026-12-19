# Dennis Personal Site Risograph Black-Red Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Dennis's personal website into a two-ink Risograph print publication ("黑胶夜幕 × 云红印章") featuring a Hero Index (`i` to `v`), Full-Screen Warm Paper Sheet overlays, redesigned 6-chapter long page, warm-paper editorial SSG article reader, 404 page, and bespoke generated Risograph illustrations.

**Architecture:** Extract chapters 02 through 06 into a stateless shared component (`src/components/SectionViews.tsx`) so both the static 6-chapter homepage and the client-side full-screen Warm Paper Sheet dialog (`src/components/HomeSheetShell.tsx`) render from one source without duplicating chapter DOM IDs. Pure CSS custom properties (`base.css`, `home.css`, `reader.css`) deliver the Option A black-red-paper palette, SVG `#riso-rough` frame-only filter, grain overlays, and wavy-underline motion with zero new npm dependencies.

**Tech Stack:** Next.js 16 (App Router SSG), React 19, TypeScript 5, Pure CSS custom properties, Vitest (`environment: 'node'`), ESLint, built-in `image-generator` subagent (Nano Banana).

**Spec:** `docs/superpowers/specs/2026-12-20-risograph-redesign-design.md`

## Global Constraints

- Platform and versions: Next.js 16 App Router SSG, React 19, TypeScript 5, Node.js >= 22.
- Zero new npm dependencies: no Tailwind CSS, Framer Motion, styled-components, jsdom, or third-party icon libraries.
- Single CSS strategy: pure CSS custom properties and semantic classes in `src/styles/base.css`, `src/styles/home.css`, and `src/styles/reader.css`.
- Offline-safe fonts: load `Young Serif`, `Literata`, and `Noto Serif SC` via `<link>` (plus `preconnect`) in `src/app/layout.tsx`, NOT `next/font/google`.
- Exact Option A color tokens: `--vinyl: #161415`, `--vinyl-elevated: #1f1c1d`, `--paper: #faf8f5`, `--paper-tint: #f3efe9`, `--ink: #181617`, `--ink-body: #342f30`, `--ink-muted: #6c6263`, `--paper-fg: #f4f0ea`, `--paper-fg-muted: #b5aca6`, `--red: #c81d1d`, `--red-hero: #d92626`, `--red-soft: #f0544f`, `--wash-red: rgba(200, 29, 29, 0.055)`, `--wash-ink: rgba(24, 22, 23, 0.045)`, `--rule-paper: rgba(24, 22, 23, 0.22)`, `--rule-vinyl: rgba(244, 240, 234, 0.16)`, `<meta name="theme-color" content="#161415">`.
- Bans: no pure `#000000` / `#ff0000`, no `#ffffff` body text on dark canvas, no generic rounded shadow-card grids, no `border-left` / `border-right` > `1px` accents, no `background-clip: text` gradient text, no `backdrop-filter: blur` default cards, no `transition: all`, no hand-drawn inline SVG illustrations.
- Typography: `--font-display: 'Young Serif', 'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif`, `--font-serif: 'Literata', 'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif`, `--font-mono: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace`; zero negative `letter-spacing` on CJK Hanzi (`-0.02em` / `-0.012em` scoped strictly to `:lang(en)`).
- `#riso-rough` SVG filter: mounted via `<RisoFilters />` inside `HomePage`, `ArticleReaderView`, and `NotFound` (not solely `RootLayout`) and applied strictly to decorative `::after` frames and `.riso-rule` dividers, never to text containers.
- Preserve existing data and contracts: keep `public/assets/server-corridor.png` on disk, keep `content/` and `src/lib/content.ts` and `src/lib/markdown.ts` unchanged, keep `[DW]` brand mark, keep `id="home"` through `id="contact"` on the long page, keep `/articles/[slug]` and `/#opensource` / `/#notes` anchor behavior intact.
- Documentation and UI copy rule: zero U+2014 em dashes.
- Git rule: create one focused Git commit after each completed task, and keep all tests/checks passing before handoff.

## Review Focus

1. **Malformed or non-sheet URL hashes** (`#opensource`, `#notes`, `#sheet/unknown`, `#sheet/`, `#sheet/practice/extra`) must return `null` from `parseSheetHash` so native anchor scrolling is never hijacked and broken dialogs never open -> pinned in **Task 4** (`tests/sheet.test.tsx`).
2. **Duplicate DOM IDs** (`id="services"`, `id="practice"`, etc., or duplicate heading IDs) when the Full-Screen Sheet renders alongside the 6-chapter long page -> pinned in **Task 3** (`tests/section-views.test.tsx`) and **Task 4** (`tests/sheet.test.tsx`).
3. **Generated PNG edge mismatch** where outer pixels of `public/assets/riso/*.png` deviate from exact `#161415` or `#FFFFFF`, producing visible rectangular borders -> pinned in **Task 1** (corner-pixel verification & calibration or CSS `mask-image`) and **Task 7** (live screenshot QA).
4. **Offline / sandbox build failure** if Google Fonts are fetched at build time -> pinned in **Task 2** (`<link>` in `layout.tsx`) and **Task 7** (sandboxed `npm run build`).
5. **Mobile (`375px` / `320px`) horizontal overflow** from 5 sheet pill tabs, long CJK/English titles, tables, or `::after` rough border pseudo-elements -> pinned in **Tasks 5 and 6** CSS rules and verified in **Task 7** (`375×812` browser screenshot QA).

## File Structure

| File | Action | Responsibility |
| --- | --- | --- |
| `public/assets/riso/hero-desk-lamp.png` | Create | Hero right-side Risograph illustration on solid `#161415` |
| `public/assets/riso/spot-services.png` | Create | Services spot illustration on solid `#FFFFFF` (`multiply`) |
| `public/assets/riso/spot-practice.png` | Create | Practice spot illustration on solid `#FFFFFF` (`multiply`) |
| `public/assets/riso/spot-opensource.png` | Create | SRE Open Source Daily spot illustration on solid `#FFFFFF` (`multiply`) |
| `public/assets/riso/spot-notes.png` | Create | Field Notes spot illustration on solid `#FFFFFF` (`multiply`) |
| `public/assets/riso/spot-contact.png` | Create | Contact spot illustration on solid `#FFFFFF` (`multiply`) |
| `public/assets/favicon.svg` | Modify | Black vinyl `#161415` + red `#d92626` `[DW]` stamp favicon |
| `src/data/site.ts` | Modify | Add `SheetSectionId`, `SheetSectionMeta`, `sheetSections` (keep all existing exports unchanged) |
| `src/components/RisoFilters.tsx` | Create | Hidden SVG `<filter id="riso-rough">` definition component |
| `src/app/layout.tsx` | Modify | Update `themeColor` to `#161415`, add Google Fonts `<link>` + `preconnect` |
| `src/styles/base.css` | Modify | Option A palette tokens, serif font stacks, grain utilities, `.riso-rule`, wavy link rules, shared header/404 styles |
| `src/components/SectionViews.tsx` | Create | Stateless shared renderers for chapters 02 to 06 (`ArticleEntry`, `SectionBodyById`) |
| `src/lib/sheetHash.ts` | Create | Pure `#sheet/<id>` hash validator, parser, and formatter |
| `src/components/HomeSheetShell.tsx` | Create | `'use client'` Hero Index (`i` to `v`) + Full-Screen Warm Paper Sheet dialog with focus/Escape/hash sync |
| `src/components/HomeScrollController.tsx` | Modify | Track `.hero-illo-wrap` parallax, update header `.is-light`/`.scrolled` and `body.on-light` |
| `src/app/page.tsx` | Modify | Mount `RisoFilters`, `HomeSheetShell`, and redesigned 6-chapter long page reusing `SectionViews` |
| `src/styles/home.css` | Modify | Full Risograph styling for Hero, Sheet dialog, 6-chapter long page, responsive breakpoints |
| `src/app/articles/[slug]/page.tsx` | Modify | Mount `RisoFilters`, add `.riso-rule` header divider |
| `src/app/not-found.tsx` | Modify | Mount `RisoFilters`, add `.riso-rule` header divider |
| `src/styles/reader.css` | Modify | Warm paper serif reader, crimson-dot blockquote, vinyl Shiki blocks, wavy links, TOC rail |
| `tests/scaffold.test.ts` | Modify | Assert `public/assets/riso/*.png` non-empty files and `sheetSections` config |
| `tests/section-views.test.tsx` | Create | Verify `SectionBodyById` for all 5 IDs, both surfaces, zero duplicate long-page IDs |
| `tests/sheet.test.tsx` | Create | Pure Node tests for `sheetHash` edge cases and `HomeSheetShell` closed/open markup |
| `tests/home.test.tsx` | Modify | Preserve existing assertions + assert Hero `i` to `v` buttons, hero image, `#riso-rough`, unique chapter IDs |
| `tests/reader.test.tsx` | Modify | Preserve existing assertions + assert `#riso-rough` present in rendered article output |

---

### Task 1: Bespoke Risograph Illustrations & Black-Red Favicon

**Files:**
- Create: `public/assets/riso/hero-desk-lamp.png`
- Create: `public/assets/riso/spot-services.png`
- Create: `public/assets/riso/spot-practice.png`
- Create: `public/assets/riso/spot-opensource.png`
- Create: `public/assets/riso/spot-notes.png`
- Create: `public/assets/riso/spot-contact.png`
- Modify: `public/assets/favicon.svg`
- Test: `tests/scaffold.test.ts`

**Interfaces:**
- Produces: 6 non-empty PNG files under `public/assets/riso/` (`hero-desk-lamp.png` on `#161415`; `spot-services.png`, `spot-practice.png`, `spot-opensource.png`, `spot-notes.png`, `spot-contact.png` on `#FFFFFF`) and updated `public/assets/favicon.svg`.

- [ ] **Step 1: Add failing asset checks in `tests/scaffold.test.ts`**

Add assertions verifying all 6 files under `public/assets/riso/` exist and have size > 0, and that `public/assets/favicon.svg` contains `#161415` and `#d92626`:

```ts
const risoAssets = [
  'public/assets/riso/hero-desk-lamp.png',
  'public/assets/riso/spot-services.png',
  'public/assets/riso/spot-practice.png',
  'public/assets/riso/spot-opensource.png',
  'public/assets/riso/spot-notes.png',
  'public/assets/riso/spot-contact.png',
];
for (const relPath of risoAssets) {
  expect(existsSync(resolve(root, relPath)), `Missing ${relPath}`).toBe(true);
  expect(statSync(resolve(root, relPath)).size, `Empty ${relPath}`).toBeGreaterThan(0);
}
const favicon = readFileSync(resolve(root, 'public/assets/favicon.svg'), 'utf8');
expect(favicon).toContain('#161415');
expect(favicon).toContain('#d92626');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/scaffold.test.ts`
Expected: FAIL reporting missing `public/assets/riso/*.png` and old favicon colors.

- [ ] **Step 3: Generate the 6 Risograph illustrations via `image-generator` subagent**

Invoke `image-generator` for each asset using a cohesive two-ink Risograph stipple print style (zero embedded text/letters/watermarks):
- `hero-desk-lamp.png` (`4:3` or `1:1`, flat `#161415` background): late-night engineer desk lamp rendered in warm cream `#f4f0ea` linework casting a subtle crimson `#d92626` stippled cone beam toward the left over a vintage CRT oscilloscope terminal with a red heartbeat waveform and minimal server silhouette.
- `spot-services.png` (`1:1`, pure `#FFFFFF` background): charcoal `#181617` ink hand-drawn utility tray with crimson `#c81d1d` gears and connected workflow nodes.
- `spot-practice.png` (`1:1`, pure `#FFFFFF` background): charcoal `#181617` ink engineering logbook with a crimson `#c81d1d` closed-loop stamp mark and indicator lamp.
- `spot-opensource.png` (`1:1`, pure `#FFFFFF` background): charcoal `#181617` folded vintage Risograph newspaper featuring a crimson `#c81d1d` oscilloscope pulse emblem on the masthead area (no readable text).
- `spot-notes.png` (`1:1`, pure `#FFFFFF` background): charcoal `#181617` open grid notebook, fountain pen, and crimson `#c81d1d` ribbon bookmark.
- `spot-contact.png` (`1:1`, pure `#FFFFFF` background): charcoal `#181617` retro radio mailbox / desk cup and folded paper airplane with a crimson `#c81d1d` antenna signal dot.

Copy the generated files into `public/assets/riso/` with the exact filenames above. If `image-generator` fails or hits quota limits, stop and notify the user before using any placeholder (do NOT draw inline SVG illustrations).

- [ ] **Step 4: Inspect edge pixels of all 6 PNGs**

Check corner pixel RGB values with a quick Python command (read-only if PIL is installed, or visual inspection via `read_file`). If outer background deviates slightly from `#161415` (`rgb(22,20,21)`) or `#FFFFFF` (`rgb(255,255,255)`), note it for soft CSS `mask-image` feathering or perform clean background-level clamping in Python/Pillow so no hard rectangle shows against the canvas. Visually inspect `hero-desk-lamp.png` and spot illustrations via `read_file`.

- [ ] **Step 5: Update `public/assets/favicon.svg`**

Update the SVG icon to a `#161415` rounded square with subtle `#d92626` accent dot/border and crisp `[DW]` monogram matching the new Risograph black-red palette.

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run tests/scaffold.test.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add public/assets/riso public/assets/favicon.svg tests/scaffold.test.ts
git commit -m "feat: add risograph black-red illustrations and favicon"
```

---

### Task 2: Site Metadata, Shared SVG Filter, Fonts & Base Design Tokens

**Files:**
- Modify: `src/data/site.ts`
- Create: `src/components/RisoFilters.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/styles/base.css`
- Test: `tests/scaffold.test.ts`

**Interfaces:**
- Produces in `src/data/site.ts`:
  - `export type SheetSectionId = 'services' | 'practice' | 'opensource' | 'notes' | 'contact';`
  - `export interface SheetSectionMeta { id: SheetSectionId; numeral: string; label: string; tabLabel: string; indexLabel: string; title: string; lede: string; illustration: string; illustrationAlt: string; }`
  - `export const sheetSections: SheetSectionMeta[]` (ordered `i` to `v` matching `services`, `practice`, `opensource`, `notes`, `contact`, preserving all existing exports `siteMeta`, `profile`, `chapters`, `services`, `cases`, `notePlaceholders`).
- Produces in `src/components/RisoFilters.tsx`:
  - `export function RisoFilters()` returning `<svg className="riso-filters" width="0" height="0" aria-hidden="true">` with `<defs><filter id="riso-rough" ...>` (`feTurbulence baseFrequency="0.045" numOctaves="2" seed="7"` + `feDisplacementMap scale="1.15"`).
- Produces in `src/styles/base.css`:
  - All Option A CSS variables, `--font-display`, `--font-serif`, `--font-mono`, `--radius-pill`, `--radius-card`, `--radius-sm`, `.riso-filters`, `.riso-rule`, `.riso-grain-dark`, `.riso-grain-paper`, `.riso-link`, updated `.cms-header`, `.reader-shell`, `.message-page`, press feedback `scale(0.97)` (`120ms ease-out`), `@media (hover: hover)` guards, and `prefers-reduced-motion: reduce`.

- [ ] **Step 1: Add failing test for `sheetSections` metadata in `tests/scaffold.test.ts`**

Assert `sheetSections` has length 5, IDs `['services', 'practice', 'opensource', 'notes', 'contact']`, Roman numerals `['i', 'ii', 'iii', 'iv', 'v']`, and each `illustration` starts with `/assets/riso/spot-` and exists on disk.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/scaffold.test.ts`
Expected: FAIL because `sheetSections` is not exported yet.

- [ ] **Step 3: Implement `sheetSections` in `src/data/site.ts`, create `src/components/RisoFilters.tsx`, update `src/app/layout.tsx`, and rewrite `src/styles/base.css`**

- In `src/data/site.ts`: export `SheetSectionId`, `SheetSectionMeta`, and `sheetSections` with exact Chinese labels (`我能做什么` / tab `能力`, `实践案例` / tab `实践`, `SRE 开源日报` / tab `日报`, `技术笔记` / tab `笔记`, `聊聊合作` / tab `联系`), concise ledes, and `/assets/riso/spot-*.png` paths. Keep all existing exports untouched.
- In `src/components/RisoFilters.tsx`: render the zero-size SVG containing `<filter id="riso-rough" x="-5%" y="-5%" width="110%" height="110%">`.
- In `src/app/layout.tsx`: set `viewport.themeColor = '#161415'`, add `<link rel="preconnect" href="https://fonts.googleapis.com" />`, `<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />`, and the Google Fonts stylesheet `<link>` for `Young Serif`, `Literata`, and `Noto Serif SC` (`display=swap`). (Suppress `@next/next/no-page-custom-font` only if ESLint flags App Router `<link>`.)
- In `src/styles/base.css`: implement all Option A tokens, typography vars, radius scale, grain dot overlays (subtle radial gradients), `.riso-rule` (`::after`/height bar filtered with `url(#riso-rough)`), `.riso-link` (crimson underline switching to `text-decoration-style: wavy` on `@media (hover: hover)`), focus rings (`--red-hero` on dark, `--red` on light), press state `scale(0.97)` (`transition: opacity 160ms ease-out, transform 120ms ease-out`), updated `.cms-header` / `.reader-shell` / `.message-page`, and `prefers-reduced-motion: reduce`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/scaffold.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/data/site.ts src/components/RisoFilters.tsx src/app/layout.tsx src/styles/base.css tests/scaffold.test.ts
git commit -m "feat: add risograph tokens, fonts, filter defs, and sheet metadata"
```

---

### Task 3: Shared Stateless Section Views (`SectionViews.tsx`)

**Files:**
- Create: `src/components/SectionViews.tsx`
- Create: `tests/section-views.test.tsx`

**Interfaces:**
- Consumes: `SheetSectionId`, `cases`, `notePlaceholders`, `profile`, `services`, `siteMeta` from `@/data/site`; `ArticleSummary` from `@/lib/content`.
- Produces:
  - `export function ArticleEntry({ entry }: { entry: ArticleSummary })`
  - `export interface SectionBodyProps { sectionId: SheetSectionId; daily: ArticleSummary[]; notes: ArticleSummary[]; surface: 'paper' | 'vinyl'; context: 'page' | 'sheet'; }`
  - `export function SectionBodyById(props: SectionBodyProps)`
  - When `context === 'sheet'`, MUST NOT emit long-page section/list IDs (`id="service-list"`, `id="case-list"`, `id="opensource-list"`, `id="note-list"`, `id="contact-methods"`, `id="services"`, `id="practice"`, `id="opensource"`, `id="notes"`, `id="contact"`).

- [ ] **Step 1: Write failing tests in `tests/section-views.test.tsx`**

Test using `renderToStaticMarkup`:
- Renders all 5 `SheetSectionId` values on both `surface="paper"` and `surface="vinyl"`.
- Verifies `services` contains all 4 service titles including `AI 工程与智能运维`.
- Verifies `practice` contains `RiskHub`, `https://github.com/wjunlove123/riskhub`, and organic card class `riso-frame`.
- Verifies `opensource` renders article link `/articles/sample-daily` and date `2026/11/01`.
- Verifies `notes` renders 4 `notePlaceholders` when empty and article entries when non-empty.
- Verifies `contact` renders `GitHub` link and hides `mailto:` when `profile.email` is empty.
- **Duplicate ID guard (Review Focus #2)**: for every `sectionId`, rendering with `context="sheet"` contains none of `id="services"`, `id="practice"`, `id="opensource"`, `id="notes"`, `id="contact"`, `id="service-list"`, `id="case-list"`, `id="opensource-list"`, `id="note-list"`, `id="contact-methods"`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/section-views.test.tsx`
Expected: FAIL because `SectionViews.tsx` does not exist yet.

- [ ] **Step 3: Implement `src/components/SectionViews.tsx`**

Build clean, stateless renderers for all 5 sections reusing one shared `formatZhDate` and `ArticleEntry`, using `context === 'page'` to decide whether to attach long-page IDs (`service-list`, `case-list`, `opensource-list`, `note-list`, `contact-methods`) and applying `.riso-frame` / `.riso-badge` / `.riso-link` classes matching Option A. In `contact`, omit the long-page `<footer>` when `context === 'sheet'` (sheet uses its own `← 返回封面` footer).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/section-views.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/SectionViews.tsx tests/section-views.test.tsx
git commit -m "feat: extract shared stateless section views for page and sheet"
```

---

### Task 4: Sheet Hash Helper & Client-Side Hero / Full-Screen Sheet Shell

**Files:**
- Create: `src/lib/sheetHash.ts`
- Create: `src/components/HomeSheetShell.tsx`
- Create: `tests/sheet.test.tsx`

**Interfaces:**
- Consumes: `SheetSectionId`, `sheetSections`, `profile`, `siteMeta` from `@/data/site`; `SectionBodyById` from `@/components/SectionViews`; `ArticleSummary` from `@/lib/content`.
- Produces in `src/lib/sheetHash.ts`:
  - `export function isValidSheetId(value: string): value is SheetSectionId`
  - `export function parseSheetHash(hash: string): SheetSectionId | null`
  - `export function toSheetHash(id: SheetSectionId): string` (returns `#sheet/${id}`)
- Produces in `src/components/HomeSheetShell.tsx`:
  - `export interface HomeSheetShellProps { daily: ArticleSummary[]; notes: ArticleSummary[]; initialSheet?: SheetSectionId | null; }`
  - `export function HomeSheetShell(props: HomeSheetShellProps)`
  - Renders the `#home` Hero Index section (`100svh`, left column with eyebrow, `h1` preserving `让系统从容运行，` and `让 AI 真正落地<span class="hero-period">。</span>`, role, 5 Roman-numeral `<button type="button">` triggers `i` to `v`; right column with `.hero-illo-wrap` and `<img src="/assets/riso/hero-desk-lamp.png" ... />`; bottom bar with `<a href="#services">向下浏览完整六章</a>` and 4 topic tags).
  - When `activeSheet` is non-null, renders the `role="dialog" aria-modal="true" aria-labelledby="sheet-${activeSheet}-title"` Full-Screen Warm Paper Sheet with sticky `.sheet-bar` (`[DW]` close button, 5 pill tabs, `44×44px` circular `×` button), 2-column `.sheet-head` (display serif title + lede + `multiply` spot illustration), `<SectionBodyById surface="paper" context="sheet" ... />`, and centered `← 返回封面` footer button.
  - Client `useEffect` behavior: reads initial `window.location.hash` via `parseSheetHash` on mount; listens to `hashchange`; updates URL via `window.history.replaceState` with `toSheetHash(id)` on open/switch and strips `#sheet/...` on close; locks `document.body.style.overflow = 'hidden'` while open and restores on close/unmount; closes on `Escape`; moves focus to close button on open and restores focus to the originating `i`–`v` trigger button on close.

- [ ] **Step 1: Write failing tests in `tests/sheet.test.tsx`**

Test in pure Node (`environment: 'node'`):
- **Hash edge cases (Review Focus #1)**:
  - `parseSheetHash('#sheet/services')` -> `'services'`
  - `parseSheetHash('#sheet/contact')` -> `'contact'`
  - `parseSheetHash('#opensource')` -> `null`
  - `parseSheetHash('#notes')` -> `null`
  - `parseSheetHash('#services')` -> `null`
  - `parseSheetHash('#sheet/unknown')` -> `null`
  - `parseSheetHash('#sheet/')` -> `null`
  - `parseSheetHash('#sheet/practice/extra')` -> `null`
  - `parseSheetHash('')` -> `null`
  - `toSheetHash('practice')` -> `'#sheet/practice'`
  - `isValidSheetId('notes')` -> `true`, `isValidSheetId('home')` -> `false`
- **Closed SSR state (`HomeSheetShell` without `initialSheet`)**:
  - Contains `id="home"`, exact hero headline `让系统从容运行，` and `让 AI 真正落地<span class="hero-period">。</span>`, `/assets/riso/hero-desk-lamp.png`, 5 `<button` triggers with `i`–`v` labels, `<a href="#services"`, and does NOT render `role="dialog"`.
- **Open SSR state (`HomeSheetShell` with `initialSheet="practice"`)**:
  - Renders `role="dialog"`, `aria-modal="true"`, `aria-labelledby="sheet-practice-title"`, `sheet-bar`, 5 tab buttons with `aria-pressed="true"` on `实践`, `/assets/riso/spot-practice.png`, `RiskHub`, `返回封面`, and zero duplicate long-page IDs (`id="practice"`, `id="case-list"`).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/sheet.test.tsx`
Expected: FAIL because `sheetHash.ts` and `HomeSheetShell.tsx` do not exist yet.

- [ ] **Step 3: Implement `src/lib/sheetHash.ts` and `src/components/HomeSheetShell.tsx`**

Write both files matching the exact interfaces and behaviors above. Remember to store the ref of the last clicked hero trigger button so closing the sheet restores focus cleanly even after switching tabs inside the dialog. Tag English runs with `lang="en"`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/sheet.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/sheetHash.ts src/components/HomeSheetShell.tsx tests/sheet.test.tsx
git commit -m "feat: add sheet hash parser and hero full-screen paper sheet shell"
```

---

### Task 5: Homepage Integration, Scroll Controller & Full Risograph `home.css`

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/components/HomeScrollController.tsx`
- Modify: `src/styles/home.css`
- Modify: `tests/home.test.tsx`

**Interfaces:**
- Consumes: `RisoFilters`, `HomeSheetShell`, `SectionBodyById`, `sheetSections`, `chapters`, `profile`, `siteMeta`, `getAllArticles`.
- Produces: Complete redesigned homepage combining Hero Index + Full-Screen Paper Sheet + 6-chapter long page (`#home` vinyl, `#services` paper, `#practice` vinyl, `#opensource` paper, `#notes` paper separated by `.riso-rule`, `#contact` vinyl + footer), updated `HomeScrollController` tracking `.hero-illo-wrap`, and full responsive `src/styles/home.css`.

- [ ] **Step 1: Expand `tests/home.test.tsx` with failing assertions for the Risograph homepage**

Keep all existing assertions intact, and add assertions checking:
- `html` contains `id="riso-rough"` (from `<RisoFilters />`).
- `html` contains `/assets/riso/hero-desk-lamp.png`.
- `html` contains `class="hero-index-btn"` (5 Roman-numeral buttons).
- `html` contains each chapter `id` (`home`, `services`, `practice`, `opensource`, `notes`, `contact`) **exactly once** (via regex match count === 1).
- `html` does NOT render `role="dialog"` on initial SSR load.
- `NotFound` test also verifies `id="riso-rough"` is present.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/home.test.tsx`
Expected: FAIL on the new Risograph assertions (`riso-rough`, `hero-desk-lamp.png`, `hero-index-btn`).

- [ ] **Step 3: Update `src/app/page.tsx`, `src/components/HomeScrollController.tsx`, and rewrite `src/styles/home.css`**

- `src/app/page.tsx`: mount `<RisoFilters />`, keep `.site-header` (`[DW]`, `SRE & AI ENGINEERING`, `聊聊合作 ↗`) and `.chapter-nav` (`01` to `06`), render `<HomeSheetShell daily={daily} notes={notes} />` for `#home`, and render chapters 02 to 06 using `<SectionBodyById context="page" ... />` with compact spot illustrations (`mix-blend-mode: multiply` on paper sections; omitted or subtle badge on dark sections so no white box ever appears on vinyl dark `#161415`!).
- `src/components/HomeScrollController.tsx`: update parallax target selector from `.hero-photo` to `.hero-illo-wrap` (gentle `translateY` + subtle scale within `prefers-reduced-motion` guard) and pause parallax updates cleanly while `body` has scroll lock (`data-sheet-open="true"` or `overflow === 'hidden'`).
- `src/styles/home.css`: full Option A Risograph styling covering:
  - Fixed `.site-header` (transparent on hero, opaque `--vinyl` or `--paper` when scrolled with smooth color transition).
  - Right-side `.chapter-nav` ticks with `--red-hero` active marker on dark and `--red` on light.
  - Hero Index (`100svh`, `min-height: 680px`, `.riso-grain-dark`, 2-column grid 52% / 48%, Roman numeral pills with `--red-hero` active fill, subtle radial edge `mask-image` on `.hero-illo-wrap img` so edges blend seamlessly into `#161415`).
  - Full-Screen Sheet overlay (`.sheet-overlay`, `220ms cubic-bezier(0.16, 1, 0.3, 1)` entrance from `opacity: 0; translateY(14px)`, sticky `.sheet-bar` with scrollable pill tabs and `44×44px` circular `×` button rotating `90deg` on hover, 2-column `.sheet-head`, `mix-blend-mode: multiply` spot illustration, `.sheet-foot`).
  - Organic rough-bordered `.riso-frame` cards (`::after` border using `filter: url(#riso-rough)`), `.riso-badge` pills, `.service-row` disclosures, `RiskHub` 3-column body, `opensource`/`notes` 3-column article rows, dashed/rough note placeholders, and Contact + Footer.
  - Responsive breakpoints: `>= 1160px`, `768px–1159px`, `<= 767px` (single-column hero with `i`–`v` index visible above the fold, horizontal scrollable `.sheet-tabs`, `44×44px` touch targets), `<= 375px` (tightened padding, zero horizontal overflow).
  - Zero `transition: all`, zero `border-left > 1px`, zero negative letter-spacing on CJK.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/home.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/page.tsx src/components/HomeScrollController.tsx src/styles/home.css tests/home.test.tsx
git commit -m "feat: integrate risograph hero, full-screen sheet, and 6-chapter home"
```

---

### Task 6: Editorial Article Reader & 404 Page Restyle

**Files:**
- Modify: `src/app/articles/[slug]/page.tsx`
- Modify: `src/app/not-found.tsx`
- Modify: `src/styles/reader.css`
- Modify: `tests/reader.test.tsx`

**Interfaces:**
- Consumes: `RisoFilters` from `@/components/RisoFilters`, Option A tokens and `.riso-rule` / `.riso-grain-paper` / `.riso-link` from `src/styles/base.css`.
- Produces: Risograph black-red warm-paper `/articles/[slug]` reading view and 404 view, both containing `<RisoFilters />` (`id="riso-rough"`).

- [ ] **Step 1: Add failing test assertions in `tests/reader.test.tsx`**

Preserve all existing assertions, and verify `id="riso-rough"` is present in both the migrated daily article render and the `ArticleReaderView` note render.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/reader.test.tsx`
Expected: FAIL because `RisoFilters` is not mounted in `ArticleReaderView` yet.

- [ ] **Step 3: Update `src/app/articles/[slug]/page.tsx`, `src/app/not-found.tsx`, and `src/styles/reader.css`**

- Mount `<RisoFilters />` inside `ArticleReaderView` and `NotFound`, and place a decorative `<div className="riso-rule" aria-hidden="true" />` directly beneath `.cms-header`.
- Rewrite `src/styles/reader.css` using Option A tokens:
  - Warm paper `#faf8f5` canvas with subtle `.riso-grain-paper` texture, `max-width: 70ch` prose in `--font-serif` `17px / 1.9` (`16px` mobile).
  - Headings in `--font-display`, crisp ink `#181617`, cover image subtle `1px solid rgba(24,22,23,0.12)` outline and `--radius-sm`.
  - Blockquote styled with `--paper-tint` / `--wash-red` surface swatch and a `6px` crimson dot (`::before`), **zero** `border-left > 1px`.
  - Inline code on `--paper-tint`; Shiki `pre.shiki` code blocks on `--vinyl` (`#161415`) with `1px solid rgba(244,240,234,0.14)`.
  - Links in `--red` with wavy underline on hover (`@media (hover: hover)`).
  - Desktop sticky TOC thin rail (`1px solid var(--rule-paper)`) with crimson hover state; mobile collapsible `<details class="toc-mobile">`.
  - Borderless 2-column `.article-pagination` text pager.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/reader.test.tsx tests/home.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/articles/[slug]/page.tsx src/app/not-found.tsx src/styles/reader.css tests/reader.test.tsx
git commit -m "feat: restyle article reader and 404 page in risograph print theme"
```

---

### Task 7: Full Verification, Live Browser Screenshot QA & Polish Fixes

**Files:**
- Inspect/fix only if visual QA or checks uncover an issue in `src/styles/*` or `src/components/*`.

**Interfaces:**
- Consumes: Complete codebase from Tasks 1 to 6.
- Produces: Verified passing test suite, typecheck, lint, offline-safe production build, and screenshot-verified desktop (`1280×800`) + mobile (`375×812`) rendering.

- [ ] **Step 1: Run full automated checks**

Run:
```bash
npm test && npm run typecheck && npm run lint && npm run build
```
Expected: all 4 succeed with exit code `0`, zero errors, and offline-safe static generation of `/` and `/articles/2026-11-01-sre-alert-to-root-cause`.

- [ ] **Step 2: Start production preview server**

Run `npm run start -- -p 3001` as a daemon (`IsDaemon: true`, `WaitMsBeforeAsync: 3000`).

- [ ] **Step 3: Perform desktop (`1280×800`) and mobile (`375×812`) browser screenshot QA**

Delegate to `browser` subagent (`Model: "flash"`):
1. Desktop `1280×800` on `http://127.0.0.1:3001/`: capture Hero Index (`i` to `v` + desk lamp illustration seamless blend check), click `ii` (`实践案例`) to capture Full-Screen Warm Paper Sheet (`RiskHub` rough border, tabs, spot illustration), switch tab to `日报`, press `Escape` to verify focus returns and dialog closes; scroll down through chapters 02 to 06 capturing light/dark rhythm and footer; check `document.documentElement.scrollWidth <= window.innerWidth`.
2. Desktop `1280×800` on `http://127.0.0.1:3001/articles/2026-11-01-sre-alert-to-root-cause`: verify cover above `h1`, serif prose, sticky TOC rail, Shiki vinyl code block, and back link `/#opensource` scrolling back to long-page chapter 04 (not hijacking the sheet!).
3. Desktop `1280×800` on `http://127.0.0.1:3001/does-not-exist`: verify Risograph 404 page.
4. Mobile `375×812` on `http://127.0.0.1:3001/`: verify Hero Index fits cleanly with `i`–`v` buttons visible, sheet tabs scroll horizontally without page overflow, and zero horizontal scrollbar across homepage and reader (`scrollWidth <= innerWidth`).

Inspect every screenshot listed in `BROWSER_HOST_FACTS` with `read_file`.

- [ ] **Step 4: Fix any visual defects discovered in Step 3 (if any)**

Apply minimal targeted CSS/markup fixes for any clipping, contrast, edge-blending halo, wrapping orphan, or overflow issue; re-run `npm test && npm run typecheck && npm run lint && npm run build`, re-verify affected viewports, and commit the fix (`fix: polish risograph visual alignment from qa`).

- [ ] **Step 5: Stop the preview server and confirm clean `git status`**

Kill the `npm run start` daemon task, verify `git status -sb` is clean, and summarize all completed changes, test/build results, and verified screenshots for the user.
