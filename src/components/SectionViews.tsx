import Link from 'next/link';
import {
  cases,
  notePlaceholders,
  profile,
  services,
  siteMeta,
  type SheetSectionId,
} from '@/data/site';
import type { ArticleSummary } from '@/lib/content';

function formatZhDate(dateStr: string): string {
  return dateStr.replaceAll('-', '/');
}

export function ArticleEntry({ entry }: { entry: ArticleSummary }) {
  const formattedDate = formatZhDate(entry.date);
  const metaText =
    entry.collection === 'daily'
      ? formattedDate
      : `${entry.category} / ${formattedDate}`;

  return (
    <article className="note-entry">
      <Link className="note-title-link" href={`/articles/${entry.slug}`}>
        <span className="note-meta">{metaText}</span>
        <div className="note-main">
          <h3 className="entry-title">{entry.title}</h3>
          {entry.excerpt ? <p className="note-summary">{entry.excerpt}</p> : null}
        </div>
        <span className="note-arrow" aria-hidden="true">
          ↗
        </span>
      </Link>
    </article>
  );
}

export interface SectionBodyProps {
  sectionId: SheetSectionId;
  daily: ArticleSummary[];
  notes: ArticleSummary[];
  surface: 'paper' | 'vinyl';
  context: 'page' | 'sheet';
}

export function SectionBodyById({
  sectionId,
  daily,
  notes,
  surface,
  context,
}: SectionBodyProps) {
  const isPage = context === 'page';
  const surfaceClass = surface === 'vinyl' ? 'surface-vinyl' : 'surface-paper';

  switch (sectionId) {
    case 'services':
      return (
        <div
          className={`service-list ${surfaceClass}`}
          id={isPage ? 'service-list' : undefined}
        >
          {services.map((service, index) => (
            <details className="service-row" key={service.title}>
              <summary className="service-summary">
                <span className="service-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="service-heading">
                  <h3 className="entry-title">{service.title}</h3>
                  <span className="service-english" lang="en">
                    {service.english}
                  </span>
                  <p className="service-description">{service.description}</p>
                </div>
                <span className="expand-icon" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="service-detail">
                <p>{service.detail}</p>
                <ol className="service-steps">
                  {service.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </details>
          ))}
        </div>
      );

    case 'practice':
      return (
        <div
          className={`case-list ${surfaceClass}`}
          id={isPage ? 'case-list' : undefined}
        >
          {!cases.length ? (
            <div className="case-empty riso-frame">
              <div className="empty-symbol" aria-hidden="true">
                <span>&#123;</span>
                <span className="symbol-dot">·</span>
                <span>&#125;</span>
              </div>
              <div className="empty-copy">
                <h3>案例整理中</h3>
                <p>故障分析、自动化实践与稳定性改进，将陆续记录在这里。</p>
              </div>
            </div>
          ) : (
            cases.map((entry, index) => (
              <details
                className="case-entry riso-frame"
                key={entry.title}
                open={index === 0}
              >
                <summary className="case-summary">
                  <span className="entry-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="entry-title">{entry.title}</h3>
                  <span className="riso-badge">{entry.category}</span>
                  <span className="expand-icon" aria-hidden="true">
                    +
                  </span>
                </summary>
                {entry.description ? (
                  <p className="case-description">{entry.description}</p>
                ) : null}
                <div className="case-body">
                  <div>
                    <h4>问题</h4>
                    <p>{entry.problem}</p>
                  </div>
                  <div>
                    <h4>处理</h4>
                    <p>{entry.action}</p>
                  </div>
                  <div>
                    <h4>结果</h4>
                    <p>{entry.outcome}</p>
                  </div>
                </div>
                {entry.url ? (
                  <a
                    className="case-link riso-link"
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    查看 GitHub <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </details>
            ))
          )}
        </div>
      );

    case 'opensource':
      return (
        <div
          className={`opensource-list ${surfaceClass}`}
          id={isPage ? 'opensource-list' : undefined}
        >
          {daily.length ? (
            daily.map((entry) => <ArticleEntry key={entry.slug} entry={entry} />)
          ) : (
            <p className="intro-copy">日报整理中</p>
          )}
        </div>
      );

    case 'notes':
      return (
        <div
          className={`note-list ${surfaceClass}`}
          id={isPage ? 'note-list' : undefined}
        >
          {notes.length
            ? notes.map((entry) => <ArticleEntry key={entry.slug} entry={entry} />)
            : notePlaceholders.map((item, index) => (
                <div className="note-placeholder" key={item.title}>
                  <span className="entry-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="entry-title">{item.title}</h3>
                  <span className="note-state riso-badge riso-badge--outline">
                    {item.state}
                  </span>
                </div>
              ))}
        </div>
      );

    case 'contact': {
      const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim());
      return (
        <div className={`contact-block ${surfaceClass}`}>
          <div className="contact-main">
            {isPage ? (
              <h2 id="contact-title" className="contact-heading">
                聊聊你的
                <br />
                <span>系统。</span>
              </h2>
            ) : null}
            <div className="contact-copy">
              <p>
                正在处理棘手的故障，
                <br />
                想用自动化与 AI 减少重复操作，
                <br />
                或让系统运行得更稳？
              </p>
              <p className="contact-invitation">
                欢迎交流问题，也欢迎交流想法。{siteMeta.footerNote}
              </p>
              <div
                id={isPage ? 'contact-methods' : undefined}
                className="contact-methods"
              >
                {hasEmail ? (
                  <a
                    className="contact-email riso-link"
                    href={`mailto:${profile.email.trim()}`}
                  >
                    {profile.email.trim()} ↗
                  </a>
                ) : null}
                {profile.links.map((entry) => (
                  <a
                    key={entry.url}
                    className="contact-social riso-link"
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {entry.label} ↗
                  </a>
                ))}
                {!hasEmail && !profile.links.length ? (
                  <p className="contact-pending">联系方式即将补充</p>
                ) : null}
              </div>
            </div>
          </div>

          {isPage ? (
            <footer className="site-footer">
              <a href="#home" className="footer-brand">
                <span>{profile.name}</span>
                <span className="footer-role" lang="en">
                  {siteMeta.footerRole}
                </span>
              </a>
              <span className="footer-note">{siteMeta.footerNote}</span>
              <a className="back-top riso-link" href="#home">
                回到顶部 <span aria-hidden="true">↑</span>
              </a>
            </footer>
          ) : null}
        </div>
      );
    }
  }
}
