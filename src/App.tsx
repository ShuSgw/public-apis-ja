import { HomePage } from './pages/HomePage';
import { LicensePage } from './pages/LicensePage';
import { useHashPath } from './useHashPath';

export function App() {
  const path = useHashPath();

  return (
    <>
      <header>
        <h1>
          <a href="#/">Public APIs 日本語版</a>
        </h1>
        <p>
          <a href="https://github.com/public-apis/public-apis" target="_blank" rel="noopener noreferrer">
            public-apis/public-apis
          </a>{' '}
          の非公式な日本語訳(機械翻訳を含む) / <a href="#/license">ライセンス (MIT)</a>
        </p>
      </header>

      {/* パスに応じて、表示するページを切り替える。知らないパスは、一覧を表示する */}
      {path === '/license' ? <LicensePage /> : <HomePage />}
    </>
  );
}
