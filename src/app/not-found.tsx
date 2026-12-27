import Link from 'next/link';
import { RisoFilters } from '@/components/RisoFilters';
import { profile, siteMeta } from '@/data/site';

export default function NotFound() {
  return (
    <div className="reader-shell riso-grain-paper">
      <RisoFilters />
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
      <main className="reader-main message-page" id="main">
        <p className="reading-meta" lang="en">
          404 / NOT FOUND
        </p>
        <h1>找不到这个页面</h1>
        <p>你要访问的文章或页面可能已移动，或者链接地址有误。</p>
        <Link className="riso-link" href="/">
          返回首页 ↗
        </Link>
      </main>
    </div>
  );
}
