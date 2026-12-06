import type { Element, Parent, Root as HastRoot } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import type { Root as MdastRoot } from 'mdast';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import {
  bundledLanguages,
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
} from 'shiki';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface CoverImage {
  src: string;
  alt: string;
}

export interface RenderedMarkdown {
  html: string;
  toc: TocItem[];
  cover: CoverImage | null;
  plainText: string;
  readingMinutes: number;
}

const SHIKI_THEME = 'github-dark-default';
const INITIAL_LANGS: BundledLanguage[] = [
  'bash',
  'yaml',
  'json',
  'typescript',
  'javascript',
  'python',
  'go',
  'sql',
  'dockerfile',
  'markdown',
  'diff',
];

let highlighterPromise: Promise<Highlighter> | null = null;

async function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [SHIKI_THEME],
      langs: INITIAL_LANGS,
    });
  }
  return highlighterPromise;
}

export function sanitizeUrl(raw: string, kind: 'link' | 'image'): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001f\u007f\\]/.test(trimmed)) return null;

  if (kind === 'image') {
    if (trimmed.startsWith('/assets/')) {
      let decoded = trimmed;
      try {
        decoded = decodeURIComponent(trimmed);
      } catch {
        return null;
      }
      if (
        decoded.includes('..') ||
        trimmed.includes('..') ||
        trimmed.includes('//') ||
        !/^\/assets\/[a-zA-Z0-9_./-]+$/.test(trimmed)
      ) {
        return null;
      }
      return trimmed;
    }

    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
        ? parsed.href
        : null;
    } catch {
      return null;
    }
  }

  if (trimmed.startsWith('#')) {
    return trimmed.length > 0 ? trimmed : null;
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return null;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    if (parsed.protocol === 'mailto:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

export function slugifyHeading(text: string, seen: Map<string, number>): string {
  const normalized = text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]+/gu, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const base = normalized || 'section';
  const count = seen.get(base) ?? 0;
  let candidate = count === 0 ? base : `${base}-${count + 1}`;
  let suffix = count + 1;

  while (seen.has(candidate) && candidate !== base) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }

  if (count === 0) {
    seen.set(base, 1);
    return base;
  }

  while (seen.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  const uniqueId = `${base}-${suffix}`;
  seen.set(base, suffix);
  seen.set(uniqueId, 1);
  return uniqueId;
}

export function estimateReadingMinutes(plainText: string): number {
  const cleaned = plainText.trim();
  if (!cleaned) return 1;
  const cjkChars = (cleaned.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g) ?? []).length;
  const nonCjkText = cleaned.replace(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g, ' ');
  const words = nonCjkText.trim() ? nonCjkText.trim().split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(cjkChars / 350 + words / 220));
}

function getLanguageFromCodeElement(codeElement: Element): string {
  const rawClass: unknown = codeElement.properties?.className;
  const classNames: unknown[] = Array.isArray(rawClass)
    ? rawClass
    : typeof rawClass === 'string'
      ? rawClass.split(/\s+/)
      : [];

  for (const item of classNames) {
    const str = String(item);
    if (str.startsWith('language-')) {
      return str.slice('language-'.length).trim().toLowerCase();
    }
  }
  return '';
}

async function highlightCodeBlocks(tree: HastRoot): Promise<void> {
  const codeBlocks: Array<{ parent: Parent; index: number; node: Element; lang: string; code: string }> = [];

  visit(tree, 'element', (node, index, parent) => {
    if (!parent || typeof index !== 'number' || node.tagName !== 'pre') return;
    const onlyChild = node.children.length === 1 ? node.children[0] : null;
    if (!onlyChild || onlyChild.type !== 'element' || onlyChild.tagName !== 'code') return;

    const lang = getLanguageFromCodeElement(onlyChild);
    const rawCode = hastToString(onlyChild).replace(/\n$/, '');
    codeBlocks.push({ parent, index, node, lang, code: rawCode });
  });

  if (!codeBlocks.length) return;

  const highlighter = await getHighlighter();
  const loaded = new Set(highlighter.getLoadedLanguages());

  for (const block of codeBlocks) {
    let targetLang = 'text';
    if (block.lang) {
      if (loaded.has(block.lang)) {
        targetLang = block.lang;
      } else if (Object.prototype.hasOwnProperty.call(bundledLanguages, block.lang)) {
        await highlighter.loadLanguage(block.lang as BundledLanguage);
        loaded.add(block.lang);
        targetLang = block.lang;
      }
    }

    const hast = highlighter.codeToHast(block.code, {
      lang: targetLang,
      theme: SHIKI_THEME,
    });
    const preNode = hast.children.find(
      (child): child is Element => child.type === 'element' && child.tagName === 'pre',
    );
    if (preNode) {
      preNode.properties = {
        ...preNode.properties,
        'data-language': block.lang || 'text',
      };
      block.parent.children[block.index] = preNode;
    }
  }
}

export async function renderMarkdown(
  source: string,
  options?: { explicitCover?: CoverImage | null },
): Promise<RenderedMarkdown> {
  let cover: CoverImage | null = null;
  if (options?.explicitCover) {
    const validExplicitSrc = sanitizeUrl(options.explicitCover.src, 'image');
    if (validExplicitSrc) {
      cover = {
        src: validExplicitSrc,
        alt: options.explicitCover.alt ?? '',
      };
    }
  }

  const toc: TocItem[] = [];
  const seenHeadingIds = new Map<string, number>();

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(() => (tree: MdastRoot) => {
      if (!tree.children.length) return;
      const first = tree.children[0];
      if (first.type !== 'paragraph' || first.children.length !== 1) return;
      const child = first.children[0];
      if (child.type !== 'image') return;
      const validSrc = sanitizeUrl(child.url, 'image');
      if (!validSrc) return;
      if (!cover) {
        cover = {
          src: validSrc,
          alt: child.alt ?? '',
        };
        tree.children.shift();
      } else if (validSrc === cover.src) {
        tree.children.shift();
      }
    })
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(() => async (tree: HastRoot) => {
      // Collect headings, sanitize links & images, wrap tables, and promote standalone images to figures.
      const tableWrapQueue: Array<{ parent: Parent; index: number; node: Element }> = [];

      visit(tree, 'element', (node, index, parent) => {
        if (node.tagName === 'h2' || node.tagName === 'h3') {
          const text = hastToString(node).trim();
          const id = slugifyHeading(text, seenHeadingIds);
          node.properties = { ...node.properties, id };
          toc.push({
            id,
            text: text || id,
            level: node.tagName === 'h2' ? 2 : 3,
          });
          return;
        }

        if (node.tagName === 'a' && parent && typeof index === 'number') {
          const safeHref = sanitizeUrl(String(node.properties?.href ?? ''), 'link');
          if (!safeHref) {
            parent.children.splice(index, 1, ...node.children);
            return index;
          }
          const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
          node.properties = {
            ...node.properties,
            href: safeHref,
            ...(isExternal ? { target: '_blank', rel: ['noopener', 'noreferrer'] } : {}),
          };
          return;
        }

        if (node.tagName === 'img' && parent && typeof index === 'number') {
          const safeSrc = sanitizeUrl(String(node.properties?.src ?? ''), 'image');
          if (!safeSrc) {
            const altText = String(node.properties?.alt ?? '').trim();
            if (altText) {
              parent.children.splice(index, 1, { type: 'text', value: altText });
            } else {
              parent.children.splice(index, 1);
            }
            return index;
          }
          node.properties = {
            src: safeSrc,
            alt: String(node.properties?.alt ?? ''),
            loading: 'lazy',
            decoding: 'async',
          };
          return;
        }

        if (
          node.tagName === 'table' &&
          parent &&
          typeof index === 'number' &&
          !(
            parent.type === 'element' &&
            parent.tagName === 'div' &&
            Array.isArray(parent.properties?.className) &&
            parent.properties.className.includes('table-wrap')
          )
        ) {
          tableWrapQueue.push({ parent, index, node });
        }
      });

      // Apply table wrappers in reverse index order per parent to preserve offsets.
      for (const entry of tableWrapQueue.reverse()) {
        entry.parent.children[entry.index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrap'] },
          children: [entry.node],
        };
      }

      // Promote standalone image paragraphs to <figure>.
      visit(tree, 'element', (node) => {
        if (node.tagName !== 'p') return;
        const significant = node.children.filter(
          (child) => !(child.type === 'text' && !child.value.trim()),
        );
        if (
          significant.length === 1 &&
          significant[0].type === 'element' &&
          significant[0].tagName === 'img'
        ) {
          node.tagName = 'figure';
          node.children = [significant[0]];
        }
      });

      await highlightCodeBlocks(tree);
    })
    .use(rehypeStringify);

  const mdast = processor.parse(source);
  const hast = (await processor.run(mdast)) as HastRoot;
  const html = String(processor.stringify(hast));
  const plainText = hastToString(hast).replace(/\s+/g, ' ').trim();
  const readingMinutes = estimateReadingMinutes(plainText);

  return {
    html,
    toc,
    cover,
    plainText,
    readingMinutes,
  };
}
