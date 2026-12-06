import Link from 'next/link';
import { HomeScrollController } from '@/components/HomeScrollController';
import {
  cases,
  chapters,
  notePlaceholders,
  profile,
  services,
  siteMeta,
} from '@/data/site';
import { getAllArticles, type ArticleSummary } from '@/lib/content';
import '@/styles/home.css';

function formatZhDate(dateStr: string): string {
  return dateStr.replaceAll('-', '/');
}

function ArticleEntry({ entry }: { entry: ArticleSummary }) {
  const formattedDate = formatZhDate(entry.date);
  const metaText =
    entry.collection === 'daily'
      ? formattedDate
      : `${entry.category} / ${formattedDate}`;

  return (
    <article className="note-entry">
      <Link className="note-title-link" href={`/articles/${entry.slug}`}>
        <h3>{entry.title}</h3>
        <span aria-hidden="true">↗</span>
      </Link>
      <p className="note-meta">{metaText}</p>
      {entry.excerpt ? <p className="note-summary">{entry.excerpt}</p> : null}
    </article>
  );
}

export default async function HomePage() {
  const { daily, notes } = await getAllArticles();
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim());

  return (
    <div className="home-shell">
      <HomeScrollController />
      <a className="skip-link" href="#main">
        跳至主要内容
      </a>

      <header className="site-header">
        <a className="wordmark" href="#home" aria-label={`${profile.name} 首页`}>
          <span className="brand-monogram" aria-hidden="true">
            <span className="brand-bracket">[</span>
            <span>{siteMeta.brandMark}</span>
            <span className="brand-bracket">]</span>
          </span>
        </a>
        <span className="header-role" lang="en">
          {siteMeta.headerRole}
        </span>
        <a className="header-contact" href="#contact">
          聊聊合作 <span aria-hidden="true">↗</span>
        </a>
      </header>

      <nav className="chapter-nav" aria-label="页面章节">
        {chapters.map((chapter, index) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            className={index === 0 ? 'is-current' : undefined}
            aria-current={index === 0 ? 'location' : undefined}
            aria-label={chapter.label}
          >
            <span>{chapter.label}</span>
            <i />
            <b>{chapter.number}</b>
          </a>
        ))}
      </nav>

      <main id="main">
        <section className="hero chapter" id="home" aria-labelledby="hero-title">
          <div className="hero-scene" aria-hidden="true">
            <div className="hero-photo" />
            <div className="hero-shade" />
          </div>
          <div className="hero-content">
            <p className="hero-eyebrow">
              <span className="small-cross" aria-hidden="true">
                +
              </span>{' '}
              {siteMeta.heroEyebrow}
            </p>
            <h1 id="hero-title" className="hero-title">
              <span>{siteMeta.heroTitleLines[0]}</span>
              <br />
              <span>
                {siteMeta.heroTitleLines[1]}
                <span className="hero-period">。</span>
              </span>
            </h1>
            <p className="hero-role" lang="en">
              {siteMeta.heroRole}
            </p>
          </div>
          <div className="hero-bottom">
            <a className="scroll-link" href="#services">
              <span className="scroll-line" aria-hidden="true" />
              向下探索<span aria-hidden="true">↓</span>
            </a>
            <p>
              {siteMeta.heroFooterTopics.map((topic, index) => (
                <span key={topic} style={{ padding: 0, color: 'inherit' }}>
                  {index > 0 ? <span>·</span> : null}
                  {topic}
                </span>
              ))}
            </p>
          </div>
          <span className="hero-coordinate" aria-hidden="true">
            {siteMeta.heroCoordinate}
          </span>
        </section>

        <section
          className="services chapter light-section"
          id="services"
          aria-labelledby="services-title"
        >
          <div className="section-intro">
            <p className="section-index" lang="en">
              02 / WHAT I DO
            </p>
            <h2 id="services-title">
              把复杂的问题，
              <br />
              处理清楚。
            </h2>
            <p className="intro-copy">
              专注 SRE 与 AI 工程。
              <br />
              关注故障背后的原因，也关注如何用自动化与 AI 让系统更从容。
            </p>
          </div>
          <div className="service-list" id="service-list">
            {services.map((service, index) => (
              <details className="service-row" key={service.title}>
                <summary className="service-summary">
                  <span className="service-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="service-heading">
                    <h3>{service.title}</h3>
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
        </section>

        <section
          className="practice chapter dark-section"
          id="practice"
          aria-labelledby="practice-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-index" lang="en">
                03 / IN PRACTICE
              </p>
              <h2 id="practice-title">实践，留下记录。</h2>
            </div>
            <p className="section-aside">
              从问题出现，到系统恢复。
              <br />
              记录过程，也记录取舍。
            </p>
          </div>
          <div id="case-list" className="case-list">
            {!cases.length ? (
              <div className="case-empty">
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
                  className="case-entry"
                  key={entry.title}
                  open={index === 0}
                >
                  <summary className="case-summary">
                    <span className="entry-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3>{entry.title}</h3>
                    <span className="entry-category">{entry.category}</span>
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
                      className="case-link"
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      查看 GitHub ↗
                    </a>
                  ) : null}
                </details>
              ))
            )}
          </div>
        </section>

        <section
          className="opensource chapter light-section"
          id="opensource"
          aria-labelledby="opensource-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-index" lang="en">
                04 / OPEN SOURCE
              </p>
              <h2 id="opensource-title">SRE 开源日报</h2>
            </div>
            <p className="section-aside">跟踪一线开源工程与 AIOps 工具演进。</p>
          </div>
          <div id="opensource-list" className="opensource-list">
            {daily.length ? (
              daily.map((entry) => <ArticleEntry key={entry.slug} entry={entry} />)
            ) : (
              <p className="intro-copy">日报整理中</p>
            )}
          </div>
        </section>

        <section
          className="notes chapter light-section"
          id="notes"
          aria-labelledby="notes-title"
        >
          <div className="section-heading">
            <div>
              <p className="section-index" lang="en">
                05 / FIELD NOTES
              </p>
              <h2 id="notes-title">技术笔记</h2>
            </div>
            <p className="section-aside">写给自己，也分享给同行。</p>
          </div>
          <div id="note-list" className="note-list">
            {notes.length
              ? notes.map((entry) => <ArticleEntry key={entry.slug} entry={entry} />)
              : notePlaceholders.map((item, index) => (
                  <div className="note-placeholder" key={item.title}>
                    <span className="entry-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3>{item.title}</h3>
                    <span className="note-state">{item.state}</span>
                  </div>
                ))}
          </div>
        </section>

        <section
          className="contact chapter dark-section"
          id="contact"
          aria-labelledby="contact-title"
        >
          <p className="section-index" lang="en">
            06 / LET’S CONNECT
          </p>
          <div className="contact-main">
            <h2 id="contact-title">
              聊聊你的
              <br />
              <span>系统。</span>
            </h2>
            <div className="contact-copy">
              <p>
                正在处理棘手的故障，
                <br />
                想用自动化与 AI 减少重复操作，
                <br />
                或让系统运行得更稳？
              </p>
              <p className="contact-invitation">欢迎交流问题，也欢迎交流想法。</p>
              <div id="contact-methods" className="contact-methods">
                {hasEmail ? (
                  <a className="contact-email" href={`mailto:${profile.email.trim()}`}>
                    {profile.email.trim()} ↗
                  </a>
                ) : null}
                {profile.links.map((entry) => (
                  <a
                    key={entry.url}
                    className="contact-social"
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
          <footer>
            <a href="#home" className="footer-brand">
              <span>{profile.name}</span>
              <span className="footer-role" lang="en">
                {siteMeta.footerRole}
              </span>
            </a>
            <span className="footer-note">{siteMeta.footerNote}</span>
            <a className="back-top" href="#home">
              回到顶部 <span aria-hidden="true">↑</span>
            </a>
          </footer>
        </section>
      </main>
    </div>
  );
}
