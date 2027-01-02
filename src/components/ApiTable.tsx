import { memo } from 'react';
import type { ApiEntry } from '../types';
import { EditLink } from './EditLink';
import { EnglishBadge } from './EnglishBadge';
import { StarButton } from './StarButton';

type Props = {
  apis: ApiEntry[];
  /** カテゴリ名(英語)→ 日本語名の対応 */
  categoryNames: Map<string, string>;
  /** 英語の原文も表示するか(訳を直すときに、原文を見比べるため) */
  showEnglish: boolean;
};

// パソコンでは表、スマホ(md 未満)では1件ずつのカードとして見せる。
// 同じ HTML のまま、CSS(md: が付いたクラス)だけで切り替えている。HTML を2つ作らないので、2,600件でも重くならない。
//   - CELL: スマホでは縦に積み、パソコンでは表のセルにする
//   - DESKTOP_COLUMN: パソコンでだけ表の列として出す(スマホでは、カードの下の小さなラベルにまとめる)
const CELL = 'block md:table-cell md:px-4 md:py-3';
const DESKTOP_COLUMN = 'hidden md:table-cell md:px-4 md:py-3';
const CHIP = 'rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600';

/** API の一覧(パソコンでは表、スマホではカード) */
export function ApiTable({ apis, categoryNames, showEnglish }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="block w-full text-left text-sm md:table">
        <thead className="hidden bg-slate-100 text-slate-600 md:table-header-group">
          <tr>
            <th className="px-4 py-3 font-semibold">API</th>
            <th className="px-4 py-3 font-semibold">説明</th>
            {showEnglish && <th className="px-4 py-3 font-semibold">説明(英語)</th>}
            <th className="px-4 py-3 font-semibold">Auth</th>
            <th className="px-4 py-3 font-semibold">HTTPS</th>
            <th className="px-4 py-3 font-semibold">CORS</th>
            <th className="px-4 py-3 font-semibold">カテゴリ</th>
          </tr>
        </thead>
        <tbody className="block divide-y divide-slate-100 md:table-row-group">
          {apis.map((api) => (
            <ApiRow
              key={`${api.cat}/${api.name}/${api.url}`}
              api={api}
              categoryName={categoryNames.get(api.cat) ?? api.cat}
              showEnglish={showEnglish}
            />
          ))}
        </tbody>
      </table>
      {apis.length === 0 && <p className="p-6 text-center text-slate-500">条件に合う API はありません</p>}
    </div>
  );
}

type RowProps = {
  api: ApiEntry;
  categoryName: string;
  showEnglish: boolean;
};

// 絞り込みのたびに2,500行以上を描き直すと重いので、中身が変わらない行は再描画しない(memo)
const ApiRow = memo(function ApiRow({ api, categoryName, showEnglish }: RowProps) {
  return (
    <tr className="block px-4 py-3 hover:bg-slate-50 md:table-row md:p-0 md:align-top">
      <td className={`${CELL} font-medium`}>
        <StarButton api={api} />
        <a href={api.url} target="_blank" rel="noopener noreferrer" className="text-base md:text-sm">
          {api.name}
        </a>
      </td>
      <td className={`${CELL} mt-1 md:mt-0`}>
        {api.descJa ?? api.desc}{' '}
        <EditLink en={api.desc} ja={api.descJa} />
      </td>
      {showEnglish && (
        <td className={`${CELL} mt-1 text-slate-600 md:mt-0`}>
          <span className="mr-1 text-xs text-slate-400 md:hidden">英語：</span>
          {api.desc}
        </td>
      )}

      {/* パソコン: 列として表示 */}
      <td className={DESKTOP_COLUMN}>{api.auth}</td>
      <td className={DESKTOP_COLUMN}>{api.https}</td>
      <td className={DESKTOP_COLUMN}>{api.cors}</td>
      <td className={DESKTOP_COLUMN}>
        {categoryName}
        {showEnglish && (
          <div className="mt-1">
            <EnglishBadge>{api.cat}</EnglishBadge>
          </div>
        )}
      </td>

      {/* スマホ: 列の代わりに、小さなラベルを1行にまとめて表示 */}
      <td className="mt-2 flex flex-wrap gap-1.5 md:hidden">
        <span className={CHIP}>認証：{api.auth}</span>
        <span className={CHIP}>HTTPS：{api.https}</span>
        <span className={CHIP}>CORS：{api.cors}</span>
        <span className={CHIP}>{categoryName}</span>
        {showEnglish && <EnglishBadge>{api.cat}</EnglishBadge>}
      </td>
    </tr>
  );
});
