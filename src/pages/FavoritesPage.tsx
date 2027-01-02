import { StarButton } from '../components/StarButton';
import { useFavorites } from '../favorites';

/** お気に入りの一覧。掲載が終了した API も残して表示する */
export function FavoritesPage() {
  const { user, favorites } = useFavorites();

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">お気に入り</h1>
      {!user ? (
        <p className="text-slate-600">ログインすると、お気に入りを表示できます。</p>
      ) : favorites.size === 0 ? (
        <p className="text-slate-600">お気に入りは、まだありません。</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
          {[...favorites].map(([key, { api, removed }]) => (
            <li key={key} className="px-4 py-3 text-sm">
              <StarButton api={api} />
              <a href={api.url} target="_blank" rel="noopener noreferrer" className="font-medium">
                {api.name}
              </a>
              {removed && <span className="ml-2 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs text-rose-700">掲載終了</span>}
              <p className="mt-1 text-slate-600">{api.descJa ?? api.desc}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
