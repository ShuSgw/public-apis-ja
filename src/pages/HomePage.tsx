import { useDeferredValue, useMemo, useState } from 'react';
import { ApiTable } from '../components/ApiTable';
import { Filters } from '../components/Filters';
import { SOURCE_REPO_URL } from '../config';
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

  // 入力欄の反応は先に返し、重い一覧の再計算は少し後回しにする(入力が引っかからないように)
  const deferredFilters = useDeferredValue(filters);

  const data = loadState.status === 'ready' ? loadState.data : null;

  const shownApis = useMemo(() => (data ? filterApis(data.apis, deferredFilters) : []), [data, deferredFilters]);
  const categoryNames = useMemo(() => new Map((data?.categories ?? []).map((c) => [c.en, c.ja ?? c.en])), [data]);
  const authTypes = useMemo(() => [...new Set((data?.apis ?? []).map((a) => a.auth))].sort(), [data]);

  return (
    <>
      <section className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">無料で使える API を、日本語で探す</h1>
        <p className="mt-2 text-slate-600">
          <a href={SOURCE_REPO_URL} target="_blank" rel="noopener noreferrer">
            public-apis
          </a>{' '}
          の非公式な日本語訳です(機械翻訳を含みます)。データはJSONとして、APIのようにも使えます(
          <a href="#/docs">使い方</a>)。
        </p>
      </section>

      {loadState.status === 'loading' && <p className="text-slate-500">読み込み中...</p>}
      {loadState.status === 'error' && <p className="text-red-600">読み込みに失敗しました: {loadState.message}</p>}

      {loadState.status === 'ready' && (
        <>
          <Filters
            filters={filters}
            onChange={setFilters}
            categories={loadState.data.categories}
            authTypes={authTypes}
            shownCount={shownApis.length}
            totalCount={loadState.data.apis.length}
          />
          <ApiTable apis={shownApis} categoryNames={categoryNames} />
        </>
      )}
    </>
  );
}
