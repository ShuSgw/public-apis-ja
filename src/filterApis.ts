import type { ApiEntry, FilterState } from './types';

/** 絞り込み条件に合う API だけを返す。条件が空の項目は、無視する */
export function filterApis(apis: ApiEntry[], filters: FilterState): ApiEntry[] {
  const query = filters.query.trim().toLowerCase();

  return apis.filter((api) => {
    // 名前・英語の説明・日本語の説明のどれかに、キーワードが含まれていればよい
    if (query) {
      const searchTarget = `${api.name} ${api.desc} ${api.descJa ?? ''}`.toLowerCase();
      if (!searchTarget.includes(query)) return false;
    }
    if (filters.category && api.cat !== filters.category) return false;
    if (filters.auth && api.auth !== filters.auth) return false;
    if (filters.httpsOnly && api.https !== 'Yes') return false;
    if (filters.corsOnly && api.cors !== 'Yes') return false;
    return true;
  });
}
