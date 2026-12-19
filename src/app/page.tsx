import { HomeScrollController } from '@/components/HomeScrollController';
import { HomeSheetShell } from '@/components/HomeSheetShell';
import { RisoFilters } from '@/components/RisoFilters';
import { SectionBodyById } from '@/components/SectionViews';
import { chapters, profile, sheetSections, siteMeta } from '@/data/site';
import { getAllArticles } from '@/lib/content';
import '@/styles/home.css';

function getSpot(id: 'services' | 'opensource' | 'notes') {
  return sheetSections.find((item) => item.id === id);
}

export default async function HomePage() {
  const { daily, notes } = await getAllArticles();
  const servicesSpot = getSpot('services');
  const opensourceSpot = getSpot('opensource');
  const notesSpot = getSpot('notes');

  return (
    <div className="home-shell">
      <RisoFilters />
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
        <a className="header-contact riso-link" href="#contact">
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
        <HomeSheetShell daily={daily} notes={notes} />

        <section
          className="services chapter light-section riso-grain-paper"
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
            {servicesSpot ? (
              <img
                className="section-spot section-spot--services"
                src={servicesSpot.illustration}
                alt=""
                aria-hidden="true"
                width={1024}
                height={1024}
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </div>
          <SectionBodyById
            sectionId="services"
            daily={daily}
            notes={notes}
            surface="paper"
            context="page"
          />
        </section>

        <section
          className="practice chapter dark-section riso-grain-dark"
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
          <SectionBodyById
            sectionId="practice"
            daily={daily}
            notes={notes}
            surface="vinyl"
            context="page"
          />
        </section>

        <section
          className="opensource chapter light-section riso-grain-paper"
          id="opensource"
          aria-labelledby="opensource-title"
        >
          <div className="section-heading section-heading--with-spot">
            <div>
              <p className="section-index" lang="en">
                04 / OPEN SOURCE
              </p>
              <h2 id="opensource-title">SRE 开源日报</h2>
              <p className="section-aside">跟踪一线开源工程与 AIOps 工具演进。</p>
            </div>
            {opensourceSpot ? (
              <img
                className="section-spot"
                src={opensourceSpot.illustration}
                alt=""
                aria-hidden="true"
                width={1024}
                height={1024}
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </div>
          <SectionBodyById
            sectionId="opensource"
            daily={daily}
            notes={notes}
            surface="paper"
            context="page"
          />
        </section>

        <div className="paper-divider-band">
          <div className="riso-rule riso-rule--muted" aria-hidden="true" />
        </div>

        <section
          className="notes chapter light-section riso-grain-paper"
          id="notes"
          aria-labelledby="notes-title"
        >
          <div className="section-heading section-heading--with-spot">
            <div>
              <p className="section-index" lang="en">
                05 / FIELD NOTES
              </p>
              <h2 id="notes-title">技术笔记</h2>
              <p className="section-aside">写给自己，也分享给同行。</p>
            </div>
            {notesSpot ? (
              <img
                className="section-spot"
                src={notesSpot.illustration}
                alt=""
                aria-hidden="true"
                width={1024}
                height={1024}
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </div>
          <SectionBodyById
            sectionId="notes"
            daily={daily}
            notes={notes}
            surface="paper"
            context="page"
          />
        </section>

        <section
          className="contact chapter dark-section riso-grain-dark"
          id="contact"
          aria-labelledby="contact-title"
        >
          <p className="section-index" lang="en">
            06 / LET’S CONNECT
          </p>
          <SectionBodyById
            sectionId="contact"
            daily={daily}
            notes={notes}
            surface="vinyl"
            context="page"
          />
        </section>
      </main>
    </div>
  );
}
