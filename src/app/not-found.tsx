import Link from 'next/link';
import { profile } from '@/data/site';

export default function NotFound() {
  return (
    <div className="reader-shell">
      <header className="cms-header">
        <Link className="cms-brand" href="/">
          <span>d.</span>
          {profile.name}
        </Link>
        <nav aria-label="文章导航">
          <Link href="/#opensource">开源日报 ↗</Link>
          <Link href="/#notes">技术笔记 ↗</Link>
        </nav>
      </header>
      <main className="reader-main message-page" id="main">
        <p className="reading-meta" lang="en">
          404 / NOT FOUND
        </p>
        <h1>找不到这个页面</h1>
        <p>你要访问的文章或页面可能已移动，或者链接地址有误。</p>
        <Link href="/">返回首页 ↗</Link>
      </main>
    </div>
  );
}
