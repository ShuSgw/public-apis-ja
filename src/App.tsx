import { Header } from './components/Header';
import { useFavorites } from './favorites';
import { DocsPage } from './pages/DocsPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { LicensePage } from './pages/LicensePage';
import { supabase } from './supabase';
import { useHashPath } from './useHashPath';

export function App() {
  const path = useHashPath();
  const { error } = useFavorites();

  return (
    <>
      <Header path={path} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* パスに応じて、表示するページを切り替える。知らないパスは、トップを表示する */}
        {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
        {path === '/docs' ? (
          <DocsPage />
        ) : path === '/license' ? (
          <LicensePage />
        ) : path === '/favorites' && supabase ? (
          <FavoritesPage />
        ) : (
          <HomePage />
        )}
      </div>
    </>
  );
}
