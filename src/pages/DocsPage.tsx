import { CodeBlock } from '../components/CodeBlock';
import { PUBLIC_DATA_URL, REPO_URL } from '../config';

/** レスポンスの項目の説明 */
const FIELDS = [
  ['name', 'API の名前'],
  ['url', 'API のドキュメントのURL'],
  ['desc', '説明(英語の原文)'],
  ['descJa', '説明(日本語訳)。翻訳前は null'],
  ['auth', '認証方式。No / apiKey / OAuth / X-Mashape-Key / User-Agent'],
  ['https', 'HTTPS に対応しているか。Yes / No'],
  ['cors', 'CORS に対応しているか。Yes / No / Unknown'],
  ['cat', 'カテゴリ名(英語)。日本語名は categories で引く'],
];

const FETCH_EXAMPLE = `const res = await fetch('${PUBLIC_DATA_URL}');
const data = await res.json();

// 例: 認証不要で、CORS に対応している API だけを取り出す
const apis = data.apis.filter((api) => api.auth === 'No' && api.cors === 'Yes');
console.log(apis[0].name, apis[0].descJa);`;

const CURL_EXAMPLE = `curl -s ${PUBLIC_DATA_URL} \\
  | jq '.apis[] | select(.cat == "Animals") | {name, descJa}'`;

const RESPONSE_EXAMPLE = `{
  "source": "https://github.com/public-apis/public-apis",
  "categories": [
    { "en": "Animals", "ja": "動物" }
  ],
  "apis": [
    {
      "name": "Axolotl",
      "url": "https://theaxolotlapi.netlify.app/",
      "desc": "Collection of axolotl pictures and facts",
      "descJa": "アホロートルの写真と事実のコレクション",
      "auth": "No",
      "https": "Yes",
      "cors": "No",
      "cat": "Animals"
    }
  ]
}`;

/** ドキュメントページ: このサイトのデータを、API として使う方法 */
export function DocsPage() {
  return (
    <article className="max-w-3xl space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">APIとして使う</h1>
        <p className="mt-3 text-slate-600">
          このサイトのデータは、JSONとして公開しています。キーの登録は要らず、URLを取得するだけで使えます。
        </p>
      </header>

      <section>
        <h2 className="mb-2 text-lg font-bold text-slate-900">エンドポイント</h2>
        <CodeBlock>{`GET ${PUBLIC_DATA_URL}`}</CodeBlock>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>認証は不要です。CORS に対応しているので、ブラウザから直接取得できます。</li>
          <li>全件(約2,500件)が、1つのJSONに入っています。</li>
          <li>毎日1回、自動で更新されます。反映には、キャッシュのため、数分かかることがあります。</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold text-slate-900">使い方の例</h2>
        <h3 className="mb-1 mt-4 text-sm font-semibold text-slate-700">JavaScript</h3>
        <CodeBlock>{FETCH_EXAMPLE}</CodeBlock>
        <h3 className="mb-1 mt-4 text-sm font-semibold text-slate-700">curl + jq</h3>
        <CodeBlock>{CURL_EXAMPLE}</CodeBlock>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold text-slate-900">レスポンスの形式</h2>
        <CodeBlock>{RESPONSE_EXAMPLE}</CodeBlock>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-2 font-semibold">項目 (apis の中)</th>
                <th className="px-4 py-2 font-semibold">内容</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FIELDS.map(([name, description]) => (
                <tr key={name}>
                  <td className="px-4 py-2 font-mono text-xs">{name}</td>
                  <td className="px-4 py-2">{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold text-slate-900">訳を直したいとき</h2>
        <p className="text-sm text-slate-600">
          おかしな訳を見つけたら、直す提案ができます。<a href="#/">トップ</a>の一覧で、説明文の横の「✎ 日本語訳を直す」を押してください。カテゴリ名は、カテゴリを選ぶと出る「✎ ○○の日本語を直す」(○○は選んだカテゴリ名)から直せます。
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-600">
          <li>GitHub の画面が開きます。英語の原文と今の訳が、入力済みです(GitHub のアカウントが必要です)。</li>
          <li>
            <code className="rounded bg-slate-100 px-1">ja</code> の部分を、よい訳に書き換えます。
          </li>
          <li>画面の指示に従って、変更を提案(プルリクエスト)します。確認のうえ、反映されます。</li>
        </ol>
        <p className="mt-3 text-sm text-slate-600">
          反映された訳は、機械翻訳より優先されます。元の英語の説明が変わった場合は、新しい説明として、あらためて翻訳されます。
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold text-slate-900">注意点</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>
            検索や絞り込みを行うサーバーはありません。取得したJSONを、使う側で絞り込んでください。
          </li>
          <li>日本語訳は機械翻訳です。誤りを含む場合があります。</li>
          <li>個人が運営する非公式のサービスで、提供を保証するものではありません。取得した結果は、キャッシュして使ってください。</li>
          <li>
            データの元は <a href="#/license">public-apis (MIT License)</a> です。
          </li>
          <li>
            誤訳の指摘や要望は、
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            へお願いします。
          </li>
        </ul>
      </section>
    </article>
  );
}
