import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import NotFound from '@/app/not-found';
import HomePage from '@/app/page';

describe('Task 4: 6-chapter SRE + AI homepage and 404 page', () => {
  it('renders all 6 chapters, 4 services, RiskHub case, migrated daily article, placeholders, and GitHub link', async () => {
    const html = renderToStaticMarkup(await HomePage());

    expect(html).toContain('id="home"');
    expect(html).toContain('id="services"');
    expect(html).toContain('id="practice"');
    expect(html).toContain('id="opensource"');
    expect(html).toContain('id="notes"');
    expect(html).toContain('id="contact"');

    expect(html).toContain('aria-label="Dennis 首页"');
    expect(html).toContain('class="brand-monogram"');
    expect(html).toContain('>DW<');
    expect(html).not.toContain('>d.<');
    expect(html).not.toContain('brand-symbol');
    expect(html).toContain('SRE &amp; AI ENGINEERING');
    expect(html).toContain('让系统从容运行，');
    expect(html).toContain('让 AI 真正落地<span class="hero-period">。</span>');
    expect(html).not.toContain('>DENNIS<');
    expect(html).not.toContain('hero-statement');

    expect(html).toContain('故障排查');
    expect(html).toContain('运维自动化');
    expect(html).toContain('稳定性提升');
    expect(html).toContain('AI 工程与智能运维');

    expect(html).toContain('RiskHub');
    expect(html).toContain('https://github.com/wjunlove123/riskhub');

    expect(html).toContain('/articles/2026-11-01-sre-alert-to-root-cause');
    expect(html).toContain('从告警到根因：一条完整链路上的 8 个开源 SRE 工具');
    expect(html).not.toContain('正在加载文章');
    expect(html).not.toContain('/admin');

    expect(html).toContain('排障记录');
    expect(html).toContain('AI 工程手记');
    expect(html).toContain('整理中');

    expect(html).toContain('href="https://github.com/wjunlove123"');
    expect(html).not.toContain('mailto:');

    expect(html).toContain('id="riso-rough"');
    expect(html).toContain('/assets/riso/hero-desk-lamp.png');
    expect(html.match(/class="hero-index-btn/g) ?? []).toHaveLength(5);
    expect(html).not.toContain('role="dialog"');

    for (const id of ['home', 'services', 'practice', 'opensource', 'notes', 'contact']) {
      expect(html.match(new RegExp(`id="${id}"`, 'g')) ?? [], `Expected unique id="${id}"`).toHaveLength(1);
    }
  });

  it('renders a warm minimalist 404 page with home link', () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toContain('id="riso-rough"');
    expect(html).toContain('class="brand-monogram"');
    expect(html).toContain('>DW<');
    expect(html).not.toContain('>d.<');
    expect(html).toContain('404');
    expect(html).toContain('href="/"');
    expect(html).toContain('返回首页');
  });
});
