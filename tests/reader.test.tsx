import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ArticlePage, {
  ArticleReaderView,
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from '@/app/articles/[slug]/page';
import type { ArticleDetail } from '@/lib/content';

describe('Task 5: SSG article reading page', () => {
  it('disables dynamicParams and pre-generates static params and metadata', async () => {
    expect(dynamicParams).toBe(false);
    const params = await generateStaticParams();
    expect(params).toContainEqual({ slug: '2026-11-01-sre-alert-to-root-cause' });

    const meta = await generateMetadata({
      params: Promise.resolve({ slug: '2026-11-01-sre-alert-to-root-cause' }),
    });
    expect(meta.title).toContain('从告警到根因：一条完整链路上的 8 个开源 SRE 工具');
    expect(meta.description).toContain('8 个开源项目');
  });

  it('renders migrated daily article with lead cover above h1, 13-item TOC, and no fake pagination', async () => {
    const html = renderToStaticMarkup(
      await ArticlePage({
        params: Promise.resolve({ slug: '2026-11-01-sre-alert-to-root-cause' }),
      }),
    );

    const coverIndex = html.indexOf('/assets/sre-daily/2026-11-01-cover.webp');
    const h1Index = html.indexOf('<h1');
    expect(coverIndex).toBeGreaterThan(-1);
    expect(h1Index).toBeGreaterThan(coverIndex);

    expect(html).toContain('class="brand-monogram"');
    expect(html).toContain('id="riso-rough"');
    expect(html).toContain('>DW<');
    expect(html).not.toContain('>d.<');
    expect(html).toContain('SRE 开源日报 · 2026/11/01 · 约');
    expect(html).toContain('认知笔记 ↗');
    expect(html).not.toContain('技术笔记');
    expect(html).not.toContain('class="reading-excerpt"');
    expect(html).toContain('class="toc-desktop"');
    expect(html).toContain('class="toc-mobile"');
    expect(html).toContain('href="#一告警来了先分流"');
    expect(html).not.toContain('class="article-pagination"');
  });

  it('shows explicit excerpt on notes, hides auto excerpt, hides TOC when <2 headings, and renders prev/next', () => {
    const baseNote: ArticleDetail = {
      slug: 'aiops-eval',
      collection: 'notes',
      title: 'Agent 工具调用评估笔记',
      date: '2026-12-03',
      category: '认知笔记',
      excerpt: '记录如何为告警分诊 Agent 建立可回归的评测集。',
      hasExplicitExcerpt: true,
      cover: null,
      readingMinutes: 3,
      html: '<h2 id="intro">引言</h2><p>正文段落</p>',
      toc: [{ id: 'intro', text: '引言', level: 2 }],
      prev: {
        slug: 'newer-note',
        title: '更新的笔记',
        date: '2026-12-05',
        collection: 'notes',
      },
      next: {
        slug: 'older-note',
        title: '更早的笔记',
        date: '2026-11-28',
        collection: 'notes',
      },
    };

    const html = renderToStaticMarkup(<ArticleReaderView article={baseNote} />);
    expect(html).toContain('id="riso-rough"');
    expect(html).toContain('class="reading-excerpt"');
    expect(html).toContain('记录如何为告警分诊 Agent 建立可回归的评测集。');
    expect(html).not.toContain('class="toc-desktop"');
    expect(html).not.toContain('class="toc-mobile"');
    expect(html).toContain('class="article-pagination"');
    expect(html).toContain('href="/articles/newer-note"');
    expect(html).toContain('href="/articles/older-note"');
    expect(html).toContain('href="/#notes"');

    const autoExcerptNote: ArticleDetail = {
      ...baseNote,
      hasExplicitExcerpt: false,
      prev: null,
      next: null,
    };
    const htmlNoExcerpt = renderToStaticMarkup(
      <ArticleReaderView article={autoExcerptNote} />,
    );
    expect(htmlNoExcerpt).not.toContain('class="reading-excerpt"');
    expect(htmlNoExcerpt).not.toContain('class="article-pagination"');
  });
});
