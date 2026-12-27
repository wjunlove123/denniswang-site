import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RisoFilters } from '@/components/RisoFilters';
import { profile, siteMeta } from '@/data/site';
import {
  getAllArticles,
  getArticleBySlug,
  type ArticleDetail,
} from '@/lib/content';
import '@/styles/reader.css';

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const { all } = await getAllArticles();
  return all.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    return { title: `文章未找到 · ${profile.name}` };
  }
  return {
    title: `${article.title} · ${profile.name}`,
    description: article.excerpt || siteMeta.description,
  };
}

function TocList({ toc }: { toc: ArticleDetail['toc'] }) {
  return (
    <ul className="toc-list">
      {toc.map((item) => (
        <li
          key={item.id}
          className={item.level === 3 ? 'toc-item toc-item--sub' : 'toc-item'}
        >
          <a href={`#${item.id}`}>{item.text}</a>
        </li>
      ))}
    </ul>
  );
}

export function ArticleReaderView({ article }: { article: ArticleDetail }) {
  const isDaily = article.collection === 'daily';
  const hasToc = article.toc.length >= 2;
  const showExcerpt =
    article.collection === 'notes' &&
    article.hasExplicitExcerpt !== false &&
    Boolean(article.excerpt);
  const formattedDate = article.date.replaceAll('-', '/');

  return (
    <div className="reader-shell riso-grain-paper">
      <RisoFilters />
      <a className="skip-link" href="#main">
        跳至主要内容
      </a>

      <header className="cms-header">
        <Link className="cms-brand" href="/" aria-label={`${profile.name} 首页`}>
          <span className="brand-monogram" aria-hidden="true">
            <span className="brand-bracket">[</span>
            <span>{siteMeta.brandMark}</span>
            <span className="brand-bracket">]</span>
          </span>
        </Link>
        <nav aria-label="文章导航">
          <Link href="/#opensource">开源日报 ↗</Link>
          <Link href="/#notes">认知笔记 ↗</Link>
        </nav>
      </header>
      <div className="riso-rule riso-rule--dark" aria-hidden="true" />

      <main
        className={hasToc ? 'reader-main reader-main--with-toc' : 'reader-main'}
        id="main"
      >
        <div className="reader-top">
          <Link className="riso-link" href={isDaily ? '/#opensource' : '/#notes'}>
            ← {isDaily ? '所有日报' : '所有笔记'}
          </Link>
        </div>

        <div
          className={
            hasToc ? 'reader-layout reader-layout--with-toc' : 'reader-layout'
          }
        >
          <article className="article-reading">
            {article.cover ? (
              <figure className="article-cover">
                <img
                  src={article.cover.src}
                  alt={article.cover.alt}
                  decoding="async"
                />
              </figure>
            ) : null}

            <p className="reading-meta">
              {article.category} · {formattedDate} · 约 {article.readingMinutes}{' '}
              分钟阅读
            </p>
            <h1>{article.title}</h1>

            {showExcerpt ? (
              <p className="reading-excerpt">{article.excerpt}</p>
            ) : null}

            {hasToc ? (
              <details className="toc-mobile">
                <summary>文章目录（{article.toc.length}）</summary>
                <nav aria-label="文章目录">
                  <TocList toc={article.toc} />
                </nav>
              </details>
            ) : null}

            {/* Built at compile time from sanitized HAST (allowDangerousHtml: false + URL whitelist). */}
            <div
              className="reading-body markdown-body"
              dangerouslySetInnerHTML={{ __html: article.html }}
            />

            {article.prev || article.next ? (
              <nav className="article-pagination" aria-label="上下篇导航">
                {article.prev ? (
                  <Link
                    className="pagination-link"
                    href={`/articles/${article.prev.slug}`}
                  >
                    <span className="pagination-label">← 上一篇</span>
                    <span className="pagination-title">{article.prev.title}</span>
                  </Link>
                ) : null}
                {article.next ? (
                  <Link
                    className="pagination-link pagination-link--next"
                    href={`/articles/${article.next.slug}`}
                  >
                    <span className="pagination-label">下一篇 →</span>
                    <span className="pagination-title">{article.next.title}</span>
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </article>

          {hasToc ? (
            <aside className="toc-desktop" aria-label="文章目录">
              <p className="toc-heading" lang="en">
                CONTENTS
              </p>
              <nav>
                <TocList toc={article.toc} />
              </nav>
            </aside>
          ) : null}
        </div>
      </main>
    </div>
  );
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    notFound();
  }
  return <ArticleReaderView article={article} />;
}
