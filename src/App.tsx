import { useDeferredValue, useMemo, useState } from 'react';
import { ApiTable } from './components/ApiTable';
import { Filters } from './components/Filters';
import { filterApis } from './filterApis';
import type { FilterState } from './types';
import { useApiData } from './useApiData';

const INITIAL_FILTERS: FilterState = {
  query: '',
  category: '',
  auth: '',
  httpsOnly: false,
  corsOnly: false,
};

export function App() {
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
      <header>
        <h1>Public APIs 日本語版</h1>
        <p>
          <a href="https://github.com/public-apis/public-apis" target="_blank" rel="noopener noreferrer">
            public-apis/public-apis
          </a>{' '}
          の非公式な日本語訳(機械翻訳を含む)
        </p>
      </header>

      {loadState.status === 'loading' && <p>読み込み中...</p>}
      {loadState.status === 'error' && <p>読み込みに失敗しました: {loadState.message}</p>}

      {data && (
        <>
          <Filters
            filters={filters}
            onChange={setFilters}
            categories={data.categories}
            authTypes={authTypes}
            shownCount={shownApis.length}
            totalCount={data.apis.length}
          />
          <main>
            <ApiTable apis={shownApis} categoryNames={categoryNames} />
          </main>
        </>
      )}
    </>
  );
}
