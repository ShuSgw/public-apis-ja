import { Header } from './components/Header';
import { DocsPage } from './pages/DocsPage';
import { HomePage } from './pages/HomePage';
import { LicensePage } from './pages/LicensePage';
import { useHashPath } from './useHashPath';

export function App() {
  const path = useHashPath();

  return (
    <>
      <Header path={path} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* パスに応じて、表示するページを切り替える。知らないパスは、トップを表示する */}
        {path === '/docs' ? <DocsPage /> : path === '/license' ? <LicensePage /> : <HomePage />}
      </div>
    </>
  );
}
