import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import NotFound from '@/app/not-found';
import HomePage from '@/app/page';

describe('pure single-screen Risograph cover and 404 page', () => {
  it('renders a non-scrolling zarazhang-style cover without long-page chapters, header, or scroll rail', async () => {
    const html = renderToStaticMarkup(await HomePage());

    expect(html).toContain('id="home"');
    expect(html).toContain('id="riso-rough"');
    expect(html).toContain('>Dennis<');
    expect(html).toContain('hello, i’m');
    expect(html).toContain('让系统从容运行，让 AI 真正落地<span class="hero-period">。</span>');
    expect(html).toContain('/assets/riso/hero-desk-lamp.png');
    expect(html.match(/hero-index-btn/g) ?? []).toHaveLength(5);

    expect(html).toContain('我能做什么');
    expect(html).toContain('实践案例');
    expect(html).toContain('SRE 开源日报');
    expect(html).toContain('认知笔记');
    expect(html).not.toContain('技术笔记');
    expect(html).toContain('聊聊合作');

    expect(html).not.toContain('site-header');
    expect(html).not.toContain('chapter-nav');
    expect(html).not.toContain('向下浏览完整六章');
    expect(html).not.toContain('id="services"');
    expect(html).not.toContain('id="practice"');
    expect(html).not.toContain('id="opensource"');
    expect(html).not.toContain('id="notes"');
    expect(html).not.toContain('id="contact"');
    expect(html).not.toContain('role="dialog"');
    expect(html).not.toContain('is-lit');
  });

  it('renders a warm minimalist 404 page with home link and filter defs', () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toContain('id="riso-rough"');
    expect(html).toContain('class="brand-monogram"');
    expect(html).toContain('>DW<');
    expect(html).not.toContain('>d.<');
    expect(html).toContain('404');
    expect(html).toContain('href="/"');
    expect(html).toContain('返回首页');
    expect(html).toContain('认知笔记 ↗');
    expect(html).not.toContain('技术笔记');
  });
});
