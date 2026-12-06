import { describe, expect, it } from 'vitest';
import {
  estimateReadingMinutes,
  renderMarkdown,
  sanitizeUrl,
  slugifyHeading,
} from '@/lib/markdown';

describe('Task 2: markdown pipeline', () => {
  it('sanitizes link and image URLs strictly', () => {
    expect(sanitizeUrl('https://github.com/wjunlove123', 'link')).toBe(
      'https://github.com/wjunlove123',
    );
    expect(sanitizeUrl('http://example.com/a', 'link')).toBe('http://example.com/a');
    expect(sanitizeUrl('mailto:dennis@denniswang.ai', 'link')).toBe(
      'mailto:dennis@denniswang.ai',
    );
    expect(sanitizeUrl('/articles/hello', 'link')).toBe('/articles/hello');
    expect(sanitizeUrl('#section', 'link')).toBe('#section');

    expect(sanitizeUrl('javascript:alert(1)', 'link')).toBeNull();
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>', 'link')).toBeNull();
    expect(sanitizeUrl('//evil.example.com', 'link')).toBeNull();

    expect(sanitizeUrl('/assets/sre-daily/2026-11-01-cover.webp', 'image')).toBe(
      '/assets/sre-daily/2026-11-01-cover.webp',
    );
    expect(sanitizeUrl('https://cdn.example.com/pic.png', 'image')).toBe(
      'https://cdn.example.com/pic.png',
    );

    expect(sanitizeUrl('/assets/../secret.png', 'image')).toBeNull();
    expect(sanitizeUrl('/assets/%2e%2e/secret.png', 'image')).toBeNull();
    expect(sanitizeUrl('data:image/svg+xml,<svg/>', 'image')).toBeNull();
    expect(sanitizeUrl('javascript:alert(1)', 'image')).toBeNull();
    expect(sanitizeUrl('relative/pic.png', 'image')).toBeNull();
  });

  it('generates deterministic, collision-free Unicode and fallback heading IDs', () => {
    const seen = new Map<string, number>();
    const id1 = slugifyHeading('总结', seen);
    const id2 = slugifyHeading('总结', seen);
    const id3 = slugifyHeading('🚀', seen);
    const id4 = slugifyHeading('---', seen);
    const id5 = slugifyHeading('一、告警来了，先分流', seen);

    expect(id1).toBe('总结');
    expect(id2).toBe('总结-2');
    expect(id3).toMatch(/^section/);
    expect(id4).toMatch(/^section/);
    expect(id3).not.toBe(id4);
    expect(id5).toContain('告警来了');
  });

  it('estimates reading time with minimum 1 minute', () => {
    expect(estimateReadingMinutes('')).toBe(1);
    expect(estimateReadingMinutes('简短笔记')).toBe(1);
    expect(estimateReadingMinutes('测试'.repeat(600))).toBeGreaterThanOrEqual(2);
  });

  it('extracts opening standalone image as lead cover only when explicitCover is absent', async () => {
    const source = [
      '![封面对话](/assets/sre-daily/2026-11-01-cover.webp)',
      '',
      '第一段正文内容。',
      '',
      '![文内配图](/assets/sre-daily/2026-11-01-chaos.webp)',
    ].join('\n');

    const autoCover = await renderMarkdown(source);
    expect(autoCover.cover).toEqual({
      src: '/assets/sre-daily/2026-11-01-cover.webp',
      alt: '封面对话',
    });
    expect(autoCover.html).not.toContain('2026-11-01-cover.webp');
    expect(autoCover.html).toContain('2026-11-01-chaos.webp');

    const withExplicitDifferent = await renderMarkdown(source, {
      explicitCover: { src: '/assets/server-corridor.png', alt: '机房' },
    });
    expect(withExplicitDifferent.cover).toEqual({
      src: '/assets/server-corridor.png',
      alt: '机房',
    });
    expect(withExplicitDifferent.html).toContain('2026-11-01-cover.webp');
    expect(withExplicitDifferent.html).toContain('2026-11-01-chaos.webp');

    const withExplicitSame = await renderMarkdown(source, {
      explicitCover: {
        src: '/assets/sre-daily/2026-11-01-cover.webp',
        alt: '显式相同封面',
      },
    });
    expect(withExplicitSame.cover).toEqual({
      src: '/assets/sre-daily/2026-11-01-cover.webp',
      alt: '显式相同封面',
    });
    expect(withExplicitSame.html).not.toContain('2026-11-01-cover.webp');
    expect(withExplicitSame.html).toContain('2026-11-01-chaos.webp');
  });

  it('renders GFM tables, lists, task lists, Shiki highlighted blocks, and TOC cleanly', async () => {
    const source = [
      '## 总结',
      '',
      '### 细节分析',
      '',
      '## 总结',
      '',
      '## 🚀',
      '',
      '| 工具 | 语言 |',
      '| --- | --- |',
      '| Cilium | Go |',
      '',
      '- [x] 完成检查',
      '- [ ] 待验证',
      '',
      '```ts',
      'const ok: boolean = true;',
      '```',
      '',
      '```unknownlang',
      'plain fallback block',
      '```',
      '',
      '```',
      'no language fence',
      '```',
    ].join('\n');

    const rendered = await renderMarkdown(source);
    expect(rendered.toc).toHaveLength(4);
    expect(rendered.toc.map((t) => t.id)).toEqual([
      '总结',
      '细节分析',
      '总结-2',
      'section',
    ]);
    for (const item of rendered.toc) {
      expect(rendered.html).toContain(`id="${item.id}"`);
    }

    expect(rendered.html).toContain('<div class="table-wrap"><table>');
    expect(rendered.html).toContain('type="checkbox"');
    expect(rendered.html).toContain('shiki');
    expect(rendered.html).toContain('data-language="ts"');
    expect(rendered.html).toContain('plain fallback block');
    expect(rendered.html).toContain('no language fence');
  });

  it('strips dangerous HTML, blocks unsafe URLs, and marks external links properly', async () => {
    const source = [
      '<script>alert(1)</script>',
      '',
      '<img src="x" onerror="alert(1)">',
      '',
      '[恶意链接](javascript:alert(1))',
      '',
      '![越界图片](/assets/../secret.png)',
      '',
      '![数据协议](data:image/svg+xml,<svg/>)',
      '',
      '[GitHub](https://github.com/wjunlove123) · [站内](/articles/demo) · [锚点](#top)',
    ].join('\n');

    const rendered = await renderMarkdown(source);
    expect(rendered.html).not.toContain('<script');
    expect(rendered.html).not.toContain('onerror');
    expect(rendered.html).not.toContain('javascript:');
    expect(rendered.html).not.toContain('/assets/../secret.png');
    expect(rendered.html).not.toContain('data:image/svg+xml');
    expect(rendered.html).toContain('恶意链接');
    expect(rendered.html).toContain(
      'href="https://github.com/wjunlove123" target="_blank" rel="noopener noreferrer"',
    );
    expect(rendered.html).toContain('<a href="/articles/demo">站内</a>');
    expect(rendered.html).toContain('<a href="#top">锚点</a>');
  });
});
