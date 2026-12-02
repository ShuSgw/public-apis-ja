import { useDeferredValue, useMemo, useState } from 'react';
import { ApiTable } from '../components/ApiTable';
import { Filters } from '../components/Filters';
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

/** API の一覧ページ */
export function HomePage() {
  const loadState = useApiData();
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // 入力欄の反応は先に返し、重い一覧の再計算は少し後回しにする(入力が引っかからないように)
  const deferredFilters = useDeferredValue(filters);

  const data = loadState.status === 'ready' ? loadState.data : null;

  const shownApis = useMemo(() => (data ? filterApis(data.apis, deferredFilters) : []), [data, deferredFilters]);
  const categoryNames = useMemo(() => new Map((data?.categories ?? []).map((c) => [c.en, c.ja ?? c.en])), [data]);
  const authTypes = useMemo(() => [...new Set((data?.apis ?? []).map((a) => a.auth))].sort(), [data]);

  if (loadState.status === 'loading') return <p>読み込み中...</p>;
  if (loadState.status === 'error') return <p>読み込みに失敗しました: {loadState.message}</p>;

  return (
    <>
      <Filters
        filters={filters}
        onChange={setFilters}
        categories={loadState.data.categories}
        authTypes={authTypes}
        shownCount={shownApis.length}
        totalCount={loadState.data.apis.length}
      />
      <main>
        <ApiTable apis={shownApis} categoryNames={categoryNames} />
      </main>
    </>
  );
}
