import type { User } from '@supabase/supabase-js';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { ApiEntry } from './types';

export type Favorite = {
  apiId: number;
  api: ApiEntry;
  /** 一覧から消えた API */
  removed: boolean;
};

type FavoritesState = {
  user: User | null;
  favorites: Map<string, Favorite>;
  error: string | null;
  toggle: (api: ApiEntry) => Promise<void>;
};

export const favoriteKey = (api: ApiEntry) => JSON.stringify([api.url, api.name, api.cat]);

const FavoritesContext = createContext<FavoritesState>({
  user: null,
  favorites: new Map(),
  error: null,
  toggle: async () => {},
});

export const useFavorites = () => useContext(FavoritesContext);

type Row = {
  api_id: number;
  apis: {
    name: string;
    url: string;
    cat: string;
    description: string;
    description_ja: string | null;
    auth: string;
    https: string;
    cors: string;
    removed_at: string | null;
  };
};

/** 自分のお気に入りを読む。本人の行だけに絞るのは、DB 側の RLS */
async function loadFavorites(): Promise<Map<string, Favorite>> {
  const { data, error } = await supabase!
    .from('favorites')
    .select('api_id, apis(name, url, cat, description, description_ja, auth, https, cors, removed_at)')
    .order('created_at', { ascending: false });
  if (error) throw error;

  return new Map(
    (data as unknown as Row[]).map(({ api_id, apis }) => {
      const { description, description_ja, removed_at, ...rest } = apis;
      const api: ApiEntry = { ...rest, desc: description, descJa: description_ja };
      return [favoriteKey(api), { apiId: api_id, api, removed: removed_at !== null }];
    }),
  );
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<Map<string, Favorite>>(new Map());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = user?.id;

  useEffect(() => {
    setFavorites(new Map());
    setError(null);
    if (!userId) return;

    let ignore = false; // 読み込み中にログアウトした場合は、結果を捨てる
    loadFavorites().then(
      (loaded) => !ignore && setFavorites(loaded),
      (e) => !ignore && setError(`お気に入りを読み込めませんでした: ${e.message}`),
    );
    return () => {
      ignore = true;
    };
  }, [userId]);

  const toggle = useCallback(
    async (api: ApiEntry) => {
      if (!supabase || !userId) return;
      setError(null);
      try {
        const current = favorites.get(favoriteKey(api));
        if (current) {
          const { error } = await supabase.from('favorites').delete().eq('api_id', current.apiId);
          if (error) throw error;
        } else {
          const found = await supabase.from('apis').select('id').match({ url: api.url, name: api.name, cat: api.cat }).single();
          if (found.error) throw found.error;
          const { error } = await supabase.from('favorites').insert({ api_id: found.data.id });
          if (error && error.code !== '23505') throw error; // 23505: 登録済み
        }
        setFavorites(await loadFavorites());
      } catch (e) {
        setError(`お気に入りを更新できませんでした: ${(e as Error).message}`);
      }
    },
    [userId, favorites],
  );

  return <FavoritesContext.Provider value={{ user, favorites, error, toggle }}>{children}</FavoritesContext.Provider>;
}
