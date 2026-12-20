import { HomeSheetShell } from '@/components/HomeSheetShell';
import { RisoFilters } from '@/components/RisoFilters';
import { getAllArticles } from '@/lib/content';
import '@/styles/home.css';

export default async function HomePage() {
  const { daily, notes } = await getAllArticles();

  return (
    <div className="home-shell">
      <RisoFilters />
      <a className="skip-link" href="#main">
        跳至主要内容
      </a>
      <main id="main">
        <HomeSheetShell daily={daily} notes={notes} />
      </main>
    </div>
  );
}
