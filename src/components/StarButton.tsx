import { useState } from 'react';
import { favoriteKey, useFavorites } from '../favorites';
import type { ApiEntry } from '../types';

/** お気に入りの★。ログインしていないときは、何も出さない */
export function StarButton({ api }: { api: ApiEntry }) {
  const { user, favorites, toggle } = useFavorites();
  const [pending, setPending] = useState(false);
  if (!user) return null;

  const active = favorites.has(favoriteKey(api));

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${api.name} をお気に入りにする`}
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await toggle(api);
        setPending(false);
      }}
      className={`mr-1.5 cursor-pointer text-lg leading-none disabled:opacity-40 ${active ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'}`}
    >
      {active ? '★' : '☆'}
    </button>
  );
}
