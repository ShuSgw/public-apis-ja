import { memo } from 'react';
import type { ApiEntry } from '../types';

type Props = {
  apis: ApiEntry[];
  /** カテゴリ名(英語)→ 日本語名の対応 */
  categoryNames: Map<string, string>;
};

/** API の一覧表 */
export function ApiTable({ apis, categoryNames }: Props) {
  return (
    <table>
      <thead>
        <tr>
          <th>API</th>
          <th>説明</th>
          <th>Auth</th>
          <th>HTTPS</th>
          <th>CORS</th>
          <th>カテゴリ</th>
        </tr>
      </thead>
      <tbody>
        {apis.map((api) => (
          <ApiRow key={`${api.cat}/${api.name}/${api.url}`} api={api} categoryName={categoryNames.get(api.cat) ?? api.cat} />
        ))}
      </tbody>
    </table>
  );
}

type RowProps = {
  api: ApiEntry;
  categoryName: string;
};

// 絞り込みのたびに2,500行以上を描き直すと重いので、中身が変わらない行は再描画しない(memo)
const ApiRow = memo(function ApiRow({ api, categoryName }: RowProps) {
  return (
    <tr>
      <td>
        <a href={api.url} target="_blank" rel="noopener noreferrer">
          {api.name}
        </a>
      </td>
      <td>{api.descJa ?? api.desc}</td>
      <td>{api.auth}</td>
      <td>{api.https}</td>
      <td>{api.cors}</td>
      <td>{categoryName}</td>
    </tr>
  );
});
