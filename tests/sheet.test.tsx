import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeSheetShell } from '@/components/HomeSheetShell';
import type { ArticleSummary } from '@/lib/content';
import { getNextTrapFocusTarget } from '@/lib/focusTrap';
import { isValidSheetId, parseSheetHash, toSheetHash } from '@/lib/sheetHash';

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

describe('Task 4: sheet hash helper and hero full-screen paper sheet shell', () => {
  it('parses only strict #sheet/<validId> hashes and leaves native anchors alone', () => {
    expect(parseSheetHash('#sheet/services')).toBe('services');
    expect(parseSheetHash('#sheet/practice')).toBe('practice');
    expect(parseSheetHash('#sheet/opensource')).toBe('opensource');
    expect(parseSheetHash('#sheet/notes')).toBe('notes');
    expect(parseSheetHash('#sheet/contact')).toBe('contact');

    expect(parseSheetHash('#opensource')).toBeNull();
    expect(parseSheetHash('#notes')).toBeNull();
    expect(parseSheetHash('#services')).toBeNull();
    expect(parseSheetHash('#sheet/unknown')).toBeNull();
    expect(parseSheetHash('#sheet/')).toBeNull();
    expect(parseSheetHash('#sheet/practice/extra')).toBeNull();
    expect(parseSheetHash('')).toBeNull();

    expect(toSheetHash('practice')).toBe('#sheet/practice');
    expect(isValidSheetId('notes')).toBe(true);
    expect(isValidSheetId('home')).toBe(false);
  });

  it('renders the black-vinyl hero index with closed sheet by default', () => {
    const html = renderToStaticMarkup(
      <HomeSheetShell daily={sampleDaily} notes={[]} />,
    );

    expect(html).toContain('id="home"');
    expect(html).toContain('让系统从容运行，');
    expect(html).toContain('让 AI 真正落地<span class="hero-period">。</span>');
    expect(html).toContain('/assets/riso/hero-desk-lamp.png');
    expect(html).not.toContain('>DENNIS<');
    expect(html).not.toContain('hero-statement');

    const indexButtons = html.match(/class="hero-index-btn/g) ?? [];
    expect(indexButtons).toHaveLength(5);
    expect(html).toContain('href="#services"');
    expect(html).toContain('向下浏览完整六章');
    expect(html).not.toContain('role="dialog"');
  });

  it('renders the warm-paper full-screen sheet dialog when initialSheet is provided', () => {
    const html = renderToStaticMarkup(
      <HomeSheetShell
        daily={sampleDaily}
        notes={[]}
        initialSheet="practice"
      />,
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('aria-labelledby="sheet-practice-title"');
    expect(html).toContain('class="sheet-bar"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('/assets/riso/spot-practice.png');
    expect(html).toContain('RiskHub');
    expect(html).toContain('返回封面');

    expect(html).not.toContain('id="practice"');
    expect(html).not.toContain('id="case-list"');
  });

  it('computes Tab / Shift+Tab focus wrap targets strictly inside the sheet dialog', () => {
    const first = { name: 'first' };
    const middle = { name: 'middle' };
    const last = { name: 'last' };
    const outside = { name: 'outside' };
    const list = [first, middle, last];

    expect(getNextTrapFocusTarget(list, last, false)).toBe(first);
    expect(getNextTrapFocusTarget(list, first, true)).toBe(last);
    expect(getNextTrapFocusTarget(list, middle, false)).toBeNull();
    expect(getNextTrapFocusTarget(list, middle, true)).toBeNull();
    expect(getNextTrapFocusTarget(list, first, false)).toBeNull();
    expect(getNextTrapFocusTarget(list, last, true)).toBeNull();
    expect(getNextTrapFocusTarget(list, outside, false)).toBe(first);
    expect(getNextTrapFocusTarget(list, outside, true)).toBe(last);
    expect(getNextTrapFocusTarget(list, null, false)).toBe(first);
    expect(getNextTrapFocusTarget(list, null, true)).toBe(last);
    expect(getNextTrapFocusTarget([], first, false)).toBeNull();
  });
});
