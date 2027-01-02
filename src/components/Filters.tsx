import type { ReactNode } from 'react';
import { useFavorites } from '../favorites';
import type { Category, FilterState } from '../types';
import { EditLink } from './EditLink';
import { EnglishBadge } from './EnglishBadge';

type Props = {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  /** 英語の原文も表示するか(絞り込みではなく、表示の切り替え) */
  showEnglish: boolean;
  onShowEnglishChange: (showEnglish: boolean) => void;
  /** お気に入りだけに絞るか(ログインしているときだけ、切り替えを出す) */
  favoritesOnly: boolean;
  onFavoritesOnlyChange: (favoritesOnly: boolean) => void;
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

// 入力部品に共通の見た目
const INPUT_CLASS =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';

// 入力欄の上に付ける小さな見出し
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{label}</span>
      {children}
    </label>
  );
}

/** 検索ボックスと絞り込みの部品。画面が広いときは、左(検索・チェック)と右(カテゴリ・認証)の2列に並べる */
export function Filters({ filters, onChange, showEnglish, onShowEnglishChange, favoritesOnly, onFavoritesOnlyChange, categories, authTypes, shownCount, totalCount }: Props) {
  const { user } = useFavorites();

  // 変更した項目だけ上書きして、親に渡す
  const update = (changes: Partial<FilterState>) => onChange({ ...filters, ...changes });

  const selectedCategory = categories.find((category) => category.en === filters.category);

  return (
    <section className="mb-4 grid gap-x-6 gap-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2">
      {/* 左の列: 検索と、チェックで絞り込む条件 */}
      <div className="flex flex-col gap-3">
        <Field label="検索">
          <input
            type="search"
            placeholder="名前・説明で検索"
            value={filters.query}
            onChange={(e) => update({ query: e.target.value })}
            className={`${INPUT_CLASS} w-full`}
          />
        </Field>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <label className="flex items-center gap-1.5 text-sm">
            <input type="checkbox" checked={filters.httpsOnly} onChange={(e) => update({ httpsOnly: e.target.checked })} />
            HTTPS
          </label>
          <label className="flex items-center gap-1.5 text-sm">
            <input type="checkbox" checked={filters.corsOnly} onChange={(e) => update({ corsOnly: e.target.checked })} />
            CORS対応
          </label>
          {user && (
            <label className="flex items-center gap-1.5 text-sm">
              <input type="checkbox" checked={favoritesOnly} onChange={(e) => onFavoritesOnlyChange(e.target.checked)} />
              ★お気に入りのみ
            </label>
          )}
          {/* 訳を直すときによく使うので、ボタンのように目立たせる。オンのときは、濃い色にする */}
          <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-300 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 has-checked:border-indigo-600 has-checked:bg-indigo-600 has-checked:text-white">
            <input
              type="checkbox"
              checked={showEnglish}
              onChange={(e) => onShowEnglishChange(e.target.checked)}
              className="h-4 w-4 cursor-pointer accent-indigo-500"
            />
            英語の原文を表示
          </label>
          <span className="ml-auto text-sm text-slate-500">
            {shownCount} / {totalCount} 件
          </span>
        </div>
      </div>

      {/* 右の列: カテゴリと認証方式。カテゴリの訳を直すリンクは、カテゴリの選択欄のすぐ下に置く */}
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Field label="カテゴリ">
            <select value={filters.category} onChange={(e) => update({ category: e.target.value })} className={`${INPUT_CLASS} w-full`}>
              <option value="">全カテゴリ</option>
              {categories.map((category) => (
                <option key={category.en} value={category.en}>
                  {category.ja ?? category.en}
                </option>
              ))}
            </select>
          </Field>

          {/* カテゴリを選んだときだけ、そのカテゴリ名の訳を直すリンクを出す。英語表示がオンなら、原文も添える */}
          {selectedCategory && (
            <div className="flex flex-wrap items-center gap-2">
              <EditLink
                en={selectedCategory.en}
                ja={selectedCategory.ja}
                label={`✎ ${selectedCategory.ja ?? selectedCategory.en}の日本語を直す`}
              />
              {showEnglish && <EnglishBadge>{selectedCategory.en}</EnglishBadge>}
            </div>
          )}
        </div>

        <Field label="認証方式">
          <select value={filters.auth} onChange={(e) => update({ auth: e.target.value })} className={`${INPUT_CLASS} w-full`}>
            <option value="">すべて</option>
            {authTypes.map((auth) => (
              <option key={auth} value={auth}>
                {AUTH_LABELS[auth] ?? auth}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </section>
  );
}
