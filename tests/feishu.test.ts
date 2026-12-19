import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildFeishuInteractiveCard,
  formatMarkdownForFeishuCard,
  parseArticleMarkdownFile,
  parseEnvFile,
  sendFeishuCard,
} from '@/lib/feishu';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('Feishu article publisher', () => {
  it('parses .env.local key-value pairs cleanly', () => {
    const env = parseEnvFile(
      '# comment\nFEISHU_WEBHOOK_URL="https://open.feishu.cn/open-apis/bot/v2/hook/abc"\nSITE_BASE_URL=https://denniswang-site.vercel.app\n',
    );
    expect(env).toEqual({
      FEISHU_WEBHOOK_URL: 'https://open.feishu.cn/open-apis/bot/v2/hook/abc',
      SITE_BASE_URL: 'https://denniswang-site.vercel.app',
    });
  });

  it('converts markdown sections and headings into Feishu-friendly blocks', () => {
    const blocks = formatMarkdownForFeishuCard(
      '开篇引子段落。\n\n## 第一个核心转折\n\n这里是解释。\n\n### 子要点\n\n---\n\n补充细节。\n\n## 留给你的反问\n\n1. 问题一',
    );
    expect(blocks).toHaveLength(3);
    expect(blocks[0]).toBe('开篇引子段落。');
    expect(blocks[1]).toContain('**▍第一个核心转折**');
    expect(blocks[1]).toContain('**子要点**');
    expect(blocks[1]).not.toContain('---');
    expect(blocks[2]).toContain('**▍留给你的反问**');
  });

  it('parses markdown frontmatter and builds an interactive card with website link', () => {
    const dir = mkdtempSync(join(tmpdir(), 'feishu-test-'));
    tempDirs.push(dir);
    const mdPath = join(dir, '2026-12-20-braess-paradox.md');
    writeFileSync(
      mdPath,
      '---\ntitle: "多修一条近路，为什么全城反而更堵了？"\ndate: "2026-12-20"\ncategory: "认知拓展"\nexcerpt: "从曼哈顿封路讲起。"\n---\n\n引子。\n\n## 选路算账\n\n正文。\n',
    );

    const article = parseArticleMarkdownFile(
      mdPath,
      'https://denniswang-site.vercel.app/',
    );
    expect(article.slug).toBe('2026-12-20-braess-paradox');
    expect(article.articleUrl).toBe(
      'https://denniswang-site.vercel.app/articles/2026-12-20-braess-paradox',
    );

    const payload = buildFeishuInteractiveCard(article);
    expect(payload.msg_type).toBe('interactive');
    expect(payload.card.header.title.content).toBe(
      '每日认知拓展｜多修一条近路，为什么全城反而更堵了？',
    );
    const actionEl = payload.card.elements.at(-1);
    expect(actionEl?.actions?.[0]?.url).toBe(
      'https://denniswang-site.vercel.app/articles/2026-12-20-braess-paradox',
    );
  });

  it('validates webhook URL and checks Feishu response status code', async () => {
    const samplePayload = buildFeishuInteractiveCard({
      slug: 'sample',
      title: '测试标题',
      date: '2026-12-20',
      category: '认知拓展',
      excerpt: '测试摘要',
      body: '正文',
      articleUrl: 'https://denniswang-site.vercel.app/articles/sample',
    });

    await expect(
      sendFeishuCard('https://example.com/bad-hook', samplePayload),
    ).rejects.toThrow(/Invalid Feishu/i);

    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ code: 0, msg: 'success' }),
    });
    await expect(
      sendFeishuCard(
        'https://open.feishu.cn/open-apis/bot/v2/hook/test-token',
        samplePayload,
        okFetch as unknown as typeof fetch,
      ),
    ).resolves.toBeUndefined();

    const errFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ code: 19024, msg: 'Key Words Not Found' }),
    });
    await expect(
      sendFeishuCard(
        'https://open.feishu.cn/open-apis/bot/v2/hook/test-token',
        samplePayload,
        errFetch as unknown as typeof fetch,
      ),
    ).rejects.toThrow(/19024/);
  });
});
