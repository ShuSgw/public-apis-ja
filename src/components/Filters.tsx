import type { Category, FilterState } from '../types';

type Props = {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  categories: Category[];
  /** データに実際に出てくる認証方式の一覧 */
  authTypes: string[];
  /** 絞り込み後の件数 */
  shownCount: number;
  totalCount: number;
};

/** 認証方式の表示名。ここに無いものは、そのまま表示する */
const AUTH_LABELS: Record<string, string> = {
  No: '認証なし',
};

/** 検索ボックスと絞り込みの部品 */
export function Filters({ filters, onChange, categories, authTypes, shownCount, totalCount }: Props) {
  // 変更した項目だけ上書きして、親に渡す
  const update = (changes: Partial<FilterState>) => onChange({ ...filters, ...changes });

  return (
    <section className="filters">
      <input
        type="search"
        placeholder="名前・説明で検索"
        value={filters.query}
        onChange={(e) => update({ query: e.target.value })}
      />

      <select value={filters.category} onChange={(e) => update({ category: e.target.value })}>
        <option value="">全カテゴリ</option>
        {categories.map((category) => (
          <option key={category.en} value={category.en}>
            {category.ja ?? category.en}
          </option>
        ))}
      </select>

      <select value={filters.auth} onChange={(e) => update({ auth: e.target.value })}>
        <option value="">Auth: すべて</option>
        {authTypes.map((auth) => (
          <option key={auth} value={auth}>
            {AUTH_LABELS[auth] ?? auth}
          </option>
        ))}
      </select>

      <label>
        <input type="checkbox" checked={filters.httpsOnly} onChange={(e) => update({ httpsOnly: e.target.checked })} />
        HTTPS
      </label>
      <label>
        <input type="checkbox" checked={filters.corsOnly} onChange={(e) => update({ corsOnly: e.target.checked })} />
        CORS対応
      </label>

      <span className="count">
        {shownCount} / {totalCount} 件
      </span>
    </section>
  );
}
