import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { getAllArticles, getArticleBySlug } from '@/lib/content';

const tempDirs: string[] = [];

function makeTempContent(): string {
  const dir = mkdtempSync(join(tmpdir(), 'dennis-content-'));
  mkdirSync(join(dir, 'daily'), { recursive: true });
  mkdirSync(join(dir, 'notes'), { recursive: true });
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('Task 3: content loader and collection index', () => {
  it('handles empty collections and non-markdown files cleanly', async () => {
    const root = makeTempContent();
    writeFileSync(join(root, 'notes', '.gitkeep'), '');
    const result = await getAllArticles(root);
    expect(result.daily).toEqual([]);
    expect(result.notes).toEqual([]);
    expect(result.all).toEqual([]);
  });

  it('accepts unquoted YAML dates and rejects impossible calendar dates or missing title', async () => {
    const root = makeTempContent();
    writeFileSync(
      join(root, 'notes', '2026-11-01-unquoted.md'),
      '---\ntitle: 测试日期\ndate: 2026-11-01\n---\n\n正文内容。\n',
    );
    const ok = await getAllArticles(root);
    expect(ok.notes[0]?.date).toBe('2026-11-01');
    expect(ok.notes[0]?.category).toBe('认知笔记');

    writeFileSync(
      join(root, 'notes', '2026-02-30-bad-date.md'),
      '---\ntitle: 非法日期\ndate: "2026-02-30"\n---\n\n正文。\n',
    );
    await expect(getAllArticles(root)).rejects.toThrow(/date/i);

    const unquotedBadRoot = makeTempContent();
    writeFileSync(
      join(unquotedBadRoot, 'notes', '2026-02-30-unquoted.md'),
      '---\ntitle: 未加引号的非法日期\ndate: 2026-02-30\n---\n\n正文。\n',
    );
    await expect(getAllArticles(unquotedBadRoot)).rejects.toThrow(/date/i);

    const timestampRoot = makeTempContent();
    writeFileSync(
      join(timestampRoot, 'notes', '2026-11-01-offset.md'),
      '---\ntitle: 带时区时间戳\ndate: 2026-11-01T01:00:00+08:00\n---\n\n正文。\n',
    );
    await expect(getAllArticles(timestampRoot)).rejects.toThrow(/date/i);

    const missingTitleRoot = makeTempContent();
    writeFileSync(
      join(missingTitleRoot, 'notes', 'no-title.md'),
      '---\ndate: "2026-11-01"\n---\n\n正文。\n',
    );
    await expect(getAllArticles(missingTitleRoot)).rejects.toThrow(/title/i);
  });

  it('validates slugs and rejects duplicate slugs across collections', async () => {
    const invalidRoot = makeTempContent();
    writeFileSync(
      join(invalidRoot, 'notes', 'Bad_Slug.md'),
      '---\ntitle: 非法文件名\ndate: "2026-11-01"\n---\n\n正文。\n',
    );
    await expect(getAllArticles(invalidRoot)).rejects.toThrow(/slug/i);

    const dupRoot = makeTempContent();
    writeFileSync(
      join(dupRoot, 'daily', 'shared-slug.md'),
      '---\ntitle: 日报\ndate: "2026-11-01"\n---\n\n日报正文。\n',
    );
    writeFileSync(
      join(dupRoot, 'notes', 'shared-slug.md'),
      '---\ntitle: 笔记\ndate: "2026-11-02"\n---\n\n笔记正文。\n',
    );
    await expect(getAllArticles(dupRoot)).rejects.toThrow(/duplicate/i);
  });

  it('filters drafts, sorts deterministically, generates excerpts, and links same-column prev/next', async () => {
    const root = makeTempContent();
    writeFileSync(
      join(root, 'daily', 'single-daily.md'),
      '---\ntitle: 唯一日报\ndate: "2026-12-01"\n---\n\n单篇日报正文。\n',
    );
    writeFileSync(
      join(root, 'notes', 'draft-note.md'),
      '---\ntitle: 草稿\ndate: "2026-12-05"\ndraft: true\n---\n\n草稿内容。\n',
    );
    writeFileSync(
      join(root, 'notes', 'note-alpha.md'),
      '---\ntitle: 笔记 Alpha\ndate: "2026-12-01"\n---\n\n' + '很长的正文'.repeat(50),
    );
    writeFileSync(
      join(root, 'notes', 'note-zeta.md'),
      '---\ntitle: 笔记 Zeta\ndate: "2026-12-01"\n---\n\n第二篇同日笔记。',
    );
    writeFileSync(
      join(root, 'notes', 'note-newest.md'),
      '---\ntitle: 最新笔记\ndate: "2026-12-02"\n---\n\n最新内容。',
    );

    const all = await getAllArticles(root);
    expect(all.notes.map((n) => n.slug)).toEqual([
      'note-newest',
      'note-zeta',
      'note-alpha',
    ]);
    expect(await getArticleBySlug('draft-note', root)).toBeNull();

    const singleDaily = await getArticleBySlug('single-daily', root);
    expect(singleDaily?.prev).toBeNull();
    expect(singleDaily?.next).toBeNull();

    const middleNote = await getArticleBySlug('note-zeta', root);
    expect(middleNote?.prev?.slug).toBe('note-newest');
    expect(middleNote?.next?.slug).toBe('note-alpha');

    const autoExcerptNote = await getArticleBySlug('note-alpha', root);
    expect(autoExcerptNote?.excerpt.length).toBeLessThanOrEqual(141);
    expect(autoExcerptNote?.excerpt.endsWith('…')).toBe(true);
  });

  it('loads the migrated real SRE daily article with 13 TOC entries and valid local assets', async () => {
    const all = await getAllArticles();
    expect(all.daily.length).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(all.notes)).toBe(true);
    for (const note of all.notes) {
      expect(note.slug.length).toBeGreaterThan(0);
      expect(note.title.length).toBeGreaterThan(0);
    }

    const migrated = await getArticleBySlug('2026-11-01-sre-alert-to-root-cause');
    expect(migrated).not.toBeNull();
    expect(migrated?.category).toBe('SRE 开源日报');
    expect(migrated?.date).toBe('2026-11-01');
    expect(migrated?.cover?.src).toBe('/assets/sre-daily/2026-11-01-cover.webp');
    expect(migrated?.toc).toHaveLength(13);
    expect(migrated?.toc.filter((item) => item.level === 2)).toHaveLength(5);
    expect(migrated?.toc.filter((item) => item.level === 3)).toHaveLength(8);
    expect(migrated?.prev).toBeNull();
    expect(migrated?.next).toBeNull();

    const assetMatches = [
      migrated?.cover?.src,
      ...Array.from(migrated?.html.matchAll(/src="(\/assets\/[^"]+)"/g) ?? []).map(
        (m) => m[1],
      ),
    ].filter((v): v is string => Boolean(v));

    expect(assetMatches).toContain('/assets/sre-daily/2026-11-01-cover.webp');
    expect(assetMatches).toContain('/assets/sre-daily/2026-11-01-alert-to-root-cause.webp');
    expect(assetMatches).toContain('/assets/sre-daily/2026-11-01-chaos.webp');

    for (const rel of assetMatches) {
      const diskPath = resolve(process.cwd(), 'public', rel.replace(/^\//, ''));
      expect(existsSync(diskPath), `Missing image asset ${diskPath}`).toBe(true);
    }
  });
});
