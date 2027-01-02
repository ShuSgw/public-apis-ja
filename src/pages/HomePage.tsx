import { useDeferredValue, useMemo, useState } from 'react';
import { ApiTable } from '../components/ApiTable';
import { Filters } from '../components/Filters';
import { SOURCE_REPO_URL } from '../config';
import { favoriteKey, useFavorites } from '../favorites';
import { filterApis } from '../filterApis';
import type { FilterState } from '../types';
import { useApiData } from '../useApiData';

const INITIAL_FILTERS: FilterState = {
  query: '',
  category: '',
  auth: '',
  httpsOnly: false,
  corsOnly: false,
};

/** トップページ: API の一覧(検索・絞り込み付き) */
export function HomePage() {
  const loadState = useApiData();
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  // 英語の原文を表示するか。絞り込みではなく、表示の切り替えなので、条件(filters)とは別に持つ
  const [showEnglish, setShowEnglish] = useState(false);

  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { user, favorites } = useFavorites();
  // ログアウトしたら、チェックが残っていても絞り込まない
  const onlyFavorites = favoritesOnly && user !== null;

  // 入力欄の反応は先に返し、重い一覧の再計算は少し後回しにする(入力が引っかからないように)
  const deferredFilters = useDeferredValue(filters);

  const data = loadState.status === 'ready' ? loadState.data : null;

  const filteredApis = useMemo(() => (data ? filterApis(data.apis, deferredFilters) : []), [data, deferredFilters]);
  const shownApis = useMemo(
    () => (onlyFavorites ? filteredApis.filter((api) => favorites.has(favoriteKey(api))) : filteredApis),
    [filteredApis, onlyFavorites, favorites],
  );
  const categoryNames = useMemo(() => new Map((data?.categories ?? []).map((c) => [c.en, c.ja ?? c.en])), [data]);
  const authTypes = useMemo(() => [...new Set((data?.apis ?? []).map((a) => a.auth))].sort(), [data]);

  return (
    <>
      <section className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">いろんなWeb APIまとめ</h1>
        <p className="mt-2 text-slate-600">
          元は英語の API 一覧(
          <a href={SOURCE_REPO_URL} target="_blank" rel="noopener noreferrer">
            public-apis
          </a>
          )です。Azure Translator に訳させたので、精度は低めです(非公式)。変な訳を見つけたら、「日本語訳を直す」から直してください。データは
          <a href="#/docs">JSON でも取得できます</a>。
        </p>
      </section>

      {loadState.status === 'loading' && <p className="text-slate-500">読み込み中...</p>}
      {loadState.status === 'error' && <p className="text-red-600">読み込みに失敗しました: {loadState.message}</p>}

      {loadState.status === 'ready' && (
        <>
          <Filters
            filters={filters}
            onChange={setFilters}
            showEnglish={showEnglish}
            onShowEnglishChange={setShowEnglish}
            favoritesOnly={favoritesOnly}
            onFavoritesOnlyChange={setFavoritesOnly}
            categories={loadState.data.categories}
            authTypes={authTypes}
            shownCount={shownApis.length}
            totalCount={loadState.data.apis.length}
          />
          <ApiTable apis={shownApis} categoryNames={categoryNames} showEnglish={showEnglish} />
        </>
      )}
    </>
  );
}
