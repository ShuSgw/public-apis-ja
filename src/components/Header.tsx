import { REPO_URL } from '../config';
import { useFavorites } from '../favorites';
import { AuthControls } from './AuthControls';

type Props = {
  /** 今のページのパス(ナビの強調表示に使う) */
  path: string;
};

/** ナビに並べるページ。ページを増やすときは、ここと App.tsx に足す */
const NAV_ITEMS = [
  { path: '/', label: 'トップ' },
  { path: '/docs', label: 'ドキュメント' },
  { path: '/license', label: 'ライセンス' },
];

/** 全ページ共通のヘッダー: ロゴ・ナビ・GitHub へのリンク */
export function Header({ path }: Props) {
  const { user } = useFavorites();
  const items = user ? [...NAV_ITEMS, { path: '/favorites', label: 'お気に入り' }] : NAV_ITEMS;

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <a href="#/" className="flex items-center gap-2 text-slate-900! no-underline!">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-8 w-8" />
          <span className="font-bold">いろんなWeb APIまとめ</span>
        </a>

        <nav className="flex gap-1 text-sm">
          {items.map((item) => (
            <a
              key={item.path}
              href={`#${item.path}`}
              className={`rounded-md px-3 py-1.5 no-underline! ${
                path === item.path ? 'bg-indigo-50! text-indigo-700! font-semibold' : 'text-slate-600! hover:bg-slate-100!'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <AuthControls />
        </div>

        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white! no-underline! hover:bg-slate-700"
        >
          <GitHubIcon />
          GitHub
        </a>
      </div>
    </header>
  );
}

/** GitHub のロゴ(Octicons のマーク) */
function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
