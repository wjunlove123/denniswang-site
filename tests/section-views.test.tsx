import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SectionBodyById } from '@/components/SectionViews';
import type { SheetSectionId } from '@/data/site';
import type { ArticleSummary } from '@/lib/content';

const sampleDaily: ArticleSummary[] = [
  {
    slug: 'sample-daily',
    collection: 'daily',
    title: '从告警到根因：开源 SRE 工具链',
    date: '2026-11-01',
    category: 'SRE 开源日报',
    excerpt: '梳理 8 个开源项目在值班响应与根因定位中的位置。',
    cover: null,
    readingMinutes: 6,
  },
];

const sampleNote: ArticleSummary[] = [
  {
    slug: 'sample-note',
    collection: 'notes',
    title: 'Agent 工具调用评估笔记',
    date: '2026-12-03',
    category: '技术笔记',
    excerpt: '记录如何建立可回归的告警分诊评测集。',
    cover: null,
    readingMinutes: 4,
  },
];

const allIds: SheetSectionId[] = [
  'services',
  'practice',
  'opensource',
  'notes',
  'contact',
];

const forbiddenSheetIds = [
  'id="services"',
  'id="practice"',
  'id="opensource"',
  'id="notes"',
  'id="contact"',
  'id="service-list"',
  'id="case-list"',
  'id="opensource-list"',
  'id="note-list"',
  'id="contact-methods"',
];

describe('Task 3: shared stateless section views', () => {
  it('renders all 5 section bodies on both paper and vinyl surfaces', () => {
    for (const surface of ['paper', 'vinyl'] as const) {
      const servicesHtml = renderToStaticMarkup(
        <SectionBodyById
          sectionId="services"
          daily={sampleDaily}
          notes={[]}
          surface={surface}
          context="page"
        />,
      );
      expect(servicesHtml).toContain('故障排查');
      expect(servicesHtml).toContain('运维自动化');
      expect(servicesHtml).toContain('稳定性提升');
      expect(servicesHtml).toContain('AI 工程与智能运维');

      const practiceHtml = renderToStaticMarkup(
        <SectionBodyById
          sectionId="practice"
          daily={sampleDaily}
          notes={[]}
          surface={surface}
          context="page"
        />,
      );
      expect(practiceHtml).toContain('RiskHub');
      expect(practiceHtml).toContain('https://github.com/wjunlove123/riskhub');
      expect(practiceHtml).toContain('riso-frame');

      const opensourceHtml = renderToStaticMarkup(
        <SectionBodyById
          sectionId="opensource"
          daily={sampleDaily}
          notes={[]}
          surface={surface}
          context="page"
        />,
      );
      expect(opensourceHtml).toContain('/articles/sample-daily');
      expect(opensourceHtml).toContain('2026/11/01');

      const notesEmptyHtml = renderToStaticMarkup(
        <SectionBodyById
          sectionId="notes"
          daily={sampleDaily}
          notes={[]}
          surface={surface}
          context="page"
        />,
      );
      expect(notesEmptyHtml).toContain('排障记录');
      expect(notesEmptyHtml).toContain('AI 工程手记');
      expect(notesEmptyHtml).toContain('整理中');

      const notesPopulatedHtml = renderToStaticMarkup(
        <SectionBodyById
          sectionId="notes"
          daily={sampleDaily}
          notes={sampleNote}
          surface={surface}
          context="page"
        />,
      );
      expect(notesPopulatedHtml).toContain('/articles/sample-note');
      expect(notesPopulatedHtml).toContain('技术笔记 / 2026/12/03');

      const contactHtml = renderToStaticMarkup(
        <SectionBodyById
          sectionId="contact"
          daily={sampleDaily}
          notes={[]}
          surface={surface}
          context="page"
        />,
      );
      expect(contactHtml).toContain('href="https://github.com/wjunlove123"');
      expect(contactHtml).not.toContain('mailto:');
    }
  });

  it('never emits long-page section or list IDs when rendered in sheet context', () => {
    for (const sectionId of allIds) {
      const html = renderToStaticMarkup(
        <SectionBodyById
          sectionId={sectionId}
          daily={sampleDaily}
          notes={[]}
          surface="paper"
          context="sheet"
        />,
      );
      for (const badId of forbiddenSheetIds) {
        expect(html, `${sectionId} sheet leaked ${badId}`).not.toContain(badId);
      }
    }
  });
});
