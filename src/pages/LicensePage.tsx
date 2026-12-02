import { SOURCE_REPO_URL } from '../config';
import { PUBLIC_APIS_LICENSE } from '../licenses';

/** ライセンスページ: データ元(public-apis)の MIT License 全文 */
export function LicensePage() {
  return (
    <article className="max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900">ライセンス</h1>
      <p className="mt-3 text-slate-600">
        このサイトのデータは、
        <a href={SOURCE_REPO_URL} target="_blank" rel="noopener noreferrer">
          public-apis
        </a>{' '}
        を元にしています。日本語訳は機械翻訳のため、誤りを含む場合があります。
      </p>
      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700">
        {PUBLIC_APIS_LICENSE}
      </pre>
      <p className="mt-6">
        <a href="#/">← 戻る</a>
      </p>
    </article>
  );
}
