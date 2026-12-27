import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import matter from 'gray-matter';

export interface FeishuArticlePayload {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: string;
  articleUrl: string;
}

export interface FeishuCardElement {
  tag: string;
  content?: string;
  actions?: Array<{
    tag: 'button';
    text: { tag: 'plain_text'; content: string };
    type: 'primary';
    url: string;
  }>;
}

export interface FeishuInteractivePayload {
  msg_type: 'interactive';
  card: {
    config: { wide_screen_mode: boolean };
    header: {
      template: string;
      title: { tag: 'plain_text'; content: string };
    };
    elements: FeishuCardElement[];
  };
}

export function parseEnvFile(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) {
      result[key] = value;
    }
  }
  return result;
}

export function loadLocalEnv(envPath: string): Record<string, string> {
  if (!existsSync(envPath)) return {};
  return parseEnvFile(readFileSync(envPath, 'utf8'));
}

export function formatMarkdownForFeishuCard(markdown: string): string[] {
  const normalized = markdown.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const rawSections = normalized.split(/\n(?=##\s+)/);
  const blocks: string[] = [];

  for (const section of rawSections) {
    const converted = section
      .split('\n')
      .filter((line) => !/^\s*---\s*$/.test(line))
      .map((line) => {
        const h2 = /^##\s+(.+)$/.exec(line);
        if (h2) return `**▍${h2[1].trim()}**`;
        const h3 = /^###\s+(.+)$/.exec(line);
        if (h3) return `**${h3[1].trim()}**`;
        return line;
      })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (converted) {
      blocks.push(converted);
    }
  }

  return blocks;
}

export function parseArticleMarkdownFile(
  filePath: string,
  siteBaseUrl = 'https://denniswang-site.vercel.app',
): FeishuArticlePayload {
  const raw = readFileSync(filePath, 'utf8');
  const parsed = matter(raw);
  const data = parsed.data as Record<string, unknown>;

  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title) {
    throw new Error(`Missing title in ${filePath}`);
  }

  const date =
    data.date instanceof Date
      ? data.date.toISOString().slice(0, 10)
      : typeof data.date === 'string'
        ? data.date.trim()
        : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Invalid date "${date}" in ${filePath}`);
  }

  const slug =
    typeof data.slug === 'string' && data.slug.trim()
      ? data.slug.trim()
      : basename(filePath, '.md');

  const category =
    typeof data.category === 'string' && data.category.trim()
      ? data.category.trim()
      : '认知拓展';

  const excerpt =
    typeof data.excerpt === 'string' ? data.excerpt.trim() : '';

  const base = siteBaseUrl.replace(/\/+$/, '');

  return {
    slug,
    title,
    date,
    category,
    excerpt,
    body: parsed.content.trim(),
    articleUrl: `${base}/articles/${slug}`,
  };
}

export function buildFeishuInteractiveCard(
  article: FeishuArticlePayload,
): FeishuInteractivePayload {
  const elements: FeishuCardElement[] = [
    {
      tag: 'markdown',
      content: article.excerpt
        ? `**${article.category}** · ${article.date}\n${article.excerpt}`
        : `**${article.category}** · ${article.date}`,
    },
  ];

  const blocks = formatMarkdownForFeishuCard(article.body);
  for (const block of blocks) {
    elements.push({ tag: 'hr' });
    elements.push({ tag: 'markdown', content: block });
  }

  elements.push({ tag: 'hr' });
  elements.push({
    tag: 'action',
    actions: [
      {
        tag: 'button',
        text: {
          tag: 'plain_text',
          content: '在个人网站阅读全文 ↗',
        },
        type: 'primary',
        url: article.articleUrl,
      },
    ],
  });

  return {
    msg_type: 'interactive',
    card: {
      config: { wide_screen_mode: true },
      header: {
        template: 'turquoise',
        title: {
          tag: 'plain_text',
          content: `每日认知拓展｜${article.title}`,
        },
      },
      elements,
    },
  };
}

export async function sendFeishuCard(
  webhookUrl: string,
  payload: FeishuInteractivePayload,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  const trimmed = webhookUrl.trim();
  if (
    !trimmed.startsWith('https://open.feishu.cn/open-apis/bot/v2/hook/') &&
    !trimmed.startsWith('https://open.larksuite.com/open-apis/bot/v2/hook/')
  ) {
    throw new Error('Invalid Feishu custom bot webhook URL');
  }

  const response = await fetchImpl(trimmed, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Feishu webhook HTTP error: ${response.status}`);
  }

  const result = (await response.json()) as {
    code?: number;
    StatusCode?: number;
    msg?: string;
    StatusMessage?: string;
  };

  const statusCode = result.code ?? result.StatusCode;
  if (statusCode !== 0) {
    const errMsg = result.msg ?? result.StatusMessage ?? JSON.stringify(result);
    throw new Error(`Feishu webhook error (${String(statusCode)}): ${errMsg}`);
  }
}
