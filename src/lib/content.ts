import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import matter from 'gray-matter';
import {
  renderMarkdown,
  sanitizeUrl,
  type CoverImage,
  type TocItem,
} from './markdown';

export type Collection = 'daily' | 'notes';

export interface ArticleNavRef {
  slug: string;
  title: string;
  date: string;
  collection: Collection;
}

export interface ArticleSummary {
  slug: string;
  collection: Collection;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  cover: CoverImage | null;
  readingMinutes: number;
}

export interface ArticleDetail extends ArticleSummary {
  html: string;
  toc: TocItem[];
  prev: ArticleNavRef | null;
  next: ArticleNavRef | null;
  hasExplicitExcerpt?: boolean;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function defaultCategory(collection: Collection): string {
  return collection === 'daily' ? 'SRE 开源日报' : '技术笔记';
}

function parseValidDate(raw: unknown, rawMatter: string, filePath: string): string {
  if (raw instanceof Date) {
    if (Number.isNaN(raw.getTime())) {
      throw new Error(`Invalid date in ${filePath}`);
    }
    const rawScalar = /^date:[ \t]*([^\r\n#]+?)(?:[ \t]+#.*)?$/m
      .exec(rawMatter)?.[1]
      ?.trim();
    if (!rawScalar || !DATE_RE.test(rawScalar)) {
      throw new Error(`Invalid date format "${rawScalar ?? ''}" in ${filePath}`);
    }
    const isoDate = raw.toISOString().slice(0, 10);
    if (rawScalar !== isoDate) {
      throw new Error(`Invalid calendar date "${rawScalar}" in ${filePath}`);
    }
    return rawScalar;
  }
  if (typeof raw !== 'string') {
    throw new Error(`Missing or invalid date in ${filePath}`);
  }
  const trimmed = raw.trim();
  const match = DATE_RE.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid date format "${trimmed}" in ${filePath}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date "${trimmed}" in ${filePath}`);
  }
  return trimmed;
}

function buildExcerpt(explicit: unknown, plainText: string): {
  excerpt: string;
  hasExplicitExcerpt: boolean;
} {
  if (typeof explicit === 'string' && explicit.trim()) {
    return { excerpt: explicit.trim(), hasExplicitExcerpt: true };
  }
  const normalized = plainText.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return { excerpt: '', hasExplicitExcerpt: false };
  }
  const excerpt =
    normalized.length > 140 ? `${normalized.slice(0, 140).trimEnd()}…` : normalized;
  return { excerpt, hasExplicitExcerpt: false };
}

async function readCollection(
  collection: Collection,
  contentRoot: string,
): Promise<ArticleDetail[]> {
  const dir = join(contentRoot, collection);
  if (!existsSync(dir)) return [];

  const entries = await readdir(dir, { withFileTypes: true });
  const mdFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();

  const items: ArticleDetail[] = [];

  for (const fileName of mdFiles) {
    const filePath = join(dir, fileName);
    const raw = await readFile(filePath, 'utf8');
    const parsed = matter(raw);
    const data = parsed.data as Record<string, unknown>;

    if (data.draft === true) continue;

    const title = typeof data.title === 'string' ? data.title.trim() : '';
    if (!title) {
      throw new Error(`Missing title in ${filePath}`);
    }
    if (title.length > 160) {
      throw new Error(`Title exceeds 160 characters in ${filePath}`);
    }

    const date = parseValidDate(data.date, parsed.matter, filePath);

    const rawSlug =
      typeof data.slug === 'string' && data.slug.trim()
        ? data.slug.trim()
        : basename(fileName, '.md');
    if (!SLUG_RE.test(rawSlug)) {
      throw new Error(`Invalid slug "${rawSlug}" in ${filePath}`);
    }

    const category =
      typeof data.category === 'string' && data.category.trim()
        ? data.category.trim()
        : defaultCategory(collection);

    let explicitCover: CoverImage | null = null;
    if (data.cover !== undefined && data.cover !== null && String(data.cover).trim() !== '') {
      const validCoverSrc = sanitizeUrl(String(data.cover), 'image');
      if (!validCoverSrc) {
        throw new Error(`Invalid cover image URL in ${filePath}`);
      }
      explicitCover = {
        src: validCoverSrc,
        alt:
          typeof data.coverAlt === 'string' && data.coverAlt.trim()
            ? data.coverAlt.trim()
            : title,
      };
    }

    const rendered = await renderMarkdown(parsed.content, { explicitCover });
    const { excerpt, hasExplicitExcerpt } = buildExcerpt(data.excerpt, rendered.plainText);

    items.push({
      slug: rawSlug,
      collection,
      title,
      date,
      category,
      excerpt,
      cover: rendered.cover,
      readingMinutes: rendered.readingMinutes,
      html: rendered.html,
      toc: rendered.toc,
      prev: null,
      next: null,
      hasExplicitExcerpt,
    });
  }

  items.sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));

  return items.map((item, idx) => {
    const newer = idx > 0 ? items[idx - 1] : null;
    const older = idx < items.length - 1 ? items[idx + 1] : null;
    return {
      ...item,
      prev: newer
        ? {
            slug: newer.slug,
            title: newer.title,
            date: newer.date,
            collection: newer.collection,
          }
        : null,
      next: older
        ? {
            slug: older.slug,
            title: older.title,
            date: older.date,
            collection: older.collection,
          }
        : null,
    };
  });
}

function toSummary(detail: ArticleDetail): ArticleSummary {
  return {
    slug: detail.slug,
    collection: detail.collection,
    title: detail.title,
    date: detail.date,
    category: detail.category,
    excerpt: detail.excerpt,
    cover: detail.cover,
    readingMinutes: detail.readingMinutes,
  };
}

async function loadAllDetailed(
  contentRoot = resolve(process.cwd(), 'content'),
): Promise<{ daily: ArticleDetail[]; notes: ArticleDetail[]; all: ArticleDetail[] }> {
  const [daily, notes] = await Promise.all([
    readCollection('daily', contentRoot),
    readCollection('notes', contentRoot),
  ]);

  const seenSlugs = new Set<string>();
  const all = [...daily, ...notes];
  for (const article of all) {
    if (seenSlugs.has(article.slug)) {
      throw new Error(`Duplicate article slug across collections: "${article.slug}"`);
    }
    seenSlugs.add(article.slug);
  }

  all.sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
  return { daily, notes, all };
}

export async function getAllArticles(
  contentRoot?: string,
): Promise<{ daily: ArticleSummary[]; notes: ArticleSummary[]; all: ArticleSummary[] }> {
  const { daily, notes, all } = await loadAllDetailed(contentRoot);
  return {
    daily: daily.map(toSummary),
    notes: notes.map(toSummary),
    all: all.map(toSummary),
  };
}

export async function getArticleBySlug(
  slug: string,
  contentRoot?: string,
): Promise<ArticleDetail | null> {
  const { all } = await loadAllDetailed(contentRoot);
  return all.find((article) => article.slug === slug) ?? null;
}
