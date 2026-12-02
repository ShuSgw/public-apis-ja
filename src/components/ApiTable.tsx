import { memo } from 'react';
import type { ApiEntry } from '../types';
import { EditLink } from './EditLink';

type Props = {
  apis: ApiEntry[];
  /** カテゴリ名(英語)→ 日本語名の対応 */
  categoryNames: Map<string, string>;
};

// 画面が狭いときは、補足の列(Auth 以降)を隠す
const HIDE_ON_MOBILE = 'hidden md:table-cell';

/** API の一覧表 */
export function ApiTable({ apis, categoryNames }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-semibold">API</th>
            <th className="px-4 py-3 font-semibold">説明</th>
            <th className={`px-4 py-3 font-semibold ${HIDE_ON_MOBILE}`}>Auth</th>
            <th className={`px-4 py-3 font-semibold ${HIDE_ON_MOBILE}`}>HTTPS</th>
            <th className={`px-4 py-3 font-semibold ${HIDE_ON_MOBILE}`}>CORS</th>
            <th className={`px-4 py-3 font-semibold ${HIDE_ON_MOBILE}`}>カテゴリ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {apis.map((api) => (
            <ApiRow key={`${api.cat}/${api.name}/${api.url}`} api={api} categoryName={categoryNames.get(api.cat) ?? api.cat} />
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
};

// 絞り込みのたびに2,500行以上を描き直すと重いので、中身が変わらない行は再描画しない(memo)
const ApiRow = memo(function ApiRow({ api, categoryName }: RowProps) {
  return (
    <tr className="align-top hover:bg-slate-50">
      <td className="px-4 py-3 font-medium">
        <a href={api.url} target="_blank" rel="noopener noreferrer">
          {api.name}
        </a>
      </td>
      <td className="px-4 py-3">
        {api.descJa ?? api.desc}{' '}
        <EditLink en={api.desc} ja={api.descJa} />
      </td>
      <td className={`px-4 py-3 ${HIDE_ON_MOBILE}`}>{api.auth}</td>
      <td className={`px-4 py-3 ${HIDE_ON_MOBILE}`}>{api.https}</td>
      <td className={`px-4 py-3 ${HIDE_ON_MOBILE}`}>{api.cors}</td>
      <td className={`px-4 py-3 ${HIDE_ON_MOBILE}`}>{categoryName}</td>
    </tr>
  );
});
